import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Order } from 'src/database/entities/order.entity';
import { OrderItem } from 'src/database/entities/order-items.entity';
import { Product } from 'src/database/entities/product.entity';
import { User } from 'src/database/entities/user.entity';
import { CartRepository } from '../cart/cart.repository';
import { CartService } from '../cart/cart.service';
import { OrderResponseDto } from './dto/order-responce.dto';
import { PaymentFactory } from '../payment/factories/payment.factory';
import { CreateSessionParams } from '../payment/interfaces/payment-provider.interface';

export enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);
  private readonly frontendUrl: string;

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly cartRepo: CartRepository,
    private readonly cartService: CartService,
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly paymentFactory: PaymentFactory,
  ) {
    this.frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
  }


  async checkout(userId: string, paymentMethod: string = 'stripe') {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const cart = await this.cartRepo.findUserCart(userId);
    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Your cart is empty');
    }

    const paymentProvider = this.paymentFactory.getProvider(paymentMethod);
    this.logger.log(`Using payment provider: ${paymentProvider.name}`);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const orderItems: OrderItem[] = [];
      let total = 0;

      for (const cartItem of cart.items) {
        if (cartItem.quantity <= 0) {
          throw new BadRequestException('Invalid quantity in cart');
        }

        const product = await queryRunner.manager.findOne(Product, {
          where: { id: cartItem.product.id },
          lock: { mode: 'pessimistic_read' },
        });

        if (!product) {
          throw new NotFoundException(`Product ${cartItem.product.name} not found`);
        }

        if (product.stock < cartItem.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${cartItem.quantity}`,
          );
        }

        const itemTotal = Number(product.price) * cartItem.quantity;
        total += itemTotal;

        const orderItem = new OrderItem();
        orderItem.productName = product.name;
        orderItem.productThumbnail = product.image ?? 'default-thumb.png';
        orderItem.priceAtPurchase = Number(product.price);
        orderItem.quantity = cartItem.quantity;
        orderItem.productId = product.id;
        orderItems.push(orderItem);
      }

      const order = new Order();
      order.user = user;
      order.status = OrderStatus.PENDING;
      order.totalPrice = total;
      order.paymentMethod = paymentMethod;
      order.orderItems = orderItems;

      const savedOrder = await queryRunner.manager.save(Order, order);

      for (const item of orderItems) {
        item.order = savedOrder;
      }
      await queryRunner.manager.save(OrderItem, orderItems);

      await queryRunner.commitTransaction();

      this.logger.log(
        `Order ${savedOrder.id} created for user ${userId} with payment method ${paymentMethod}`,
      );

      const sessionParams: CreateSessionParams = {
        orderId: savedOrder.id,
        userId: user.id,
        userEmail: user.email,
        items: orderItems.map((item) => ({
          name: item.productName,
          description: `${item.quantity}x ${item.productName}`,
          amount: Number(item.priceAtPurchase),
          quantity: item.quantity,
          imageUrl: item.productThumbnail,
        })),
        successUrl: `${this.frontendUrl}/orders/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${this.frontendUrl}/orders/cancel?id=${savedOrder.id}`,
        metadata: {
          orderNumber: savedOrder.id,
        },
      };

      const paymentSession = await paymentProvider.createSession(sessionParams);

      savedOrder.paymentSessionId = paymentSession.sessionId;
      await this.orderRepository.save(savedOrder);

      return {
        message: 'Order created successfully. Complete payment to confirm.',
        orderId: savedOrder.id,
        paymentMethod: paymentProvider.name,
        paymentUrl: paymentSession.url,
        sessionId: paymentSession.sessionId,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Checkout failed for user ${userId}:`, error.stack);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async handlePaymentSuccess(orderId: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(Order, {
        where: { id: orderId },
        relations: ['orderItems', 'user'],
      });

      if (!order) {
        throw new NotFoundException(`Order ${orderId} not found`);
      }

      if (order.status === OrderStatus.PAID) {
        this.logger.warn(`Order ${orderId} already marked as paid. Skipping.`);
        return;
      }

      if (order.status !== OrderStatus.PENDING) {
        throw new BadRequestException(
          `Order ${orderId} has invalid status: ${order.status}. Expected PENDING.`,
        );
      }

      for (const item of order.orderItems) {
        const product = await queryRunner.manager.findOne(Product, {
          where: { id: item.productId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!product) {
          throw new NotFoundException(`Product ${item.productName} not found`);
        }

        if (product.stock < item.quantity) {
          order.status = OrderStatus.FAILED;
          await queryRunner.manager.save(order);
          await queryRunner.commitTransaction();

          this.logger.error(
            `Insufficient stock for order ${orderId}. Product: ${product.name}`,
          );

          throw new BadRequestException(
            `Payment received but insufficient stock for ${product.name}. Order marked as failed.`,
          );
        }

        product.stock -= item.quantity;
        await queryRunner.manager.save(product);
      }

      order.status = OrderStatus.PAID;
      order.paidAt = new Date();
      await queryRunner.manager.save(order);

      await queryRunner.commitTransaction();

      this.logger.log(`Order ${orderId} marked as PAID and stock reduced successfully`);

      try {
        await this.cartService.clearCart(order.user.id);
        this.logger.log(`Cart cleared for user ${order.user.id}`);
      } catch (error) {
        this.logger.error(`Failed to clear cart for user ${order.user.id}:`, error.message);
      }
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Payment success handling failed for order ${orderId}:`, error.stack);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async handlePaymentCancelled(orderId: string): Promise<void> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.status === OrderStatus.PENDING) {
      order.status = OrderStatus.CANCELLED;
      await this.orderRepository.save(order);
      this.logger.log(`Order ${orderId} cancelled`);
    }
  }



  async getHistory(userId: string): Promise<OrderResponseDto[]> {
    const orders = await this.orderRepository.find({
      where: { user: { id: userId } },
      relations: ['orderItems'],
      order: { createdAt: 'DESC' }
    });

    if (!orders || orders.length === 0) {
      return [];
    }

    return orders.map((order) => ({
      id: order.id,
      totalPrice: Number(order.totalPrice),
      status: order.status,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      paidAt: order.paidAt,
      items: order.orderItems.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        priceAtPurchase: Number(item.priceAtPurchase),
        thumbnail: item.productThumbnail ?? 'default.png',
      })),
    }));
  }


  async getOrderById(orderId: string, userId: string): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findOne({
      where: {
        id: orderId,
        user: { id: userId }
      },
      relations: ['orderItems', 'user'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return {
      id: order.id,
      totalPrice: Number(order.totalPrice),
      status: order.status,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      paidAt: order.paidAt,
      items: order.orderItems.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        priceAtPurchase: Number(item.priceAtPurchase),
        thumbnail: item.productThumbnail ?? 'default.png',
      })),
    };
  }


  async cancelOrder(orderId: string): Promise<void> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    if (order.status === OrderStatus.PAID) {
      throw new BadRequestException('Cannot cancel an order that has already been paid.');
    }

    if (order.status === OrderStatus.CANCELLED) {
      return;
    }

    order.status = OrderStatus.CANCELLED;
    await this.orderRepository.save(order);

    this.logger.log(`Order ${orderId} has been cancelled.`);
  }

}