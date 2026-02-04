import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OrderItem } from "src/database/entities/order-items.entity";
import { Order } from "src/database/entities/order.entity";
import { OrderRepository } from "./order.repository";
import { OrderService } from "./order.service";
import { OrderController } from "./order.controller";
import { CartModule } from "../cart/cart.module";
import { ConfigModule } from "@nestjs/config";
import { WebhookController } from "./webhook.controller";
import { Product } from "src/database/entities/product.entity";
import { User } from "src/database/entities/user.entity";
import { PaymentModule } from "../payment/payment.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Product, User]),
    ConfigModule,
    CartModule,
    PaymentModule, 
  ],
  controllers: [OrderController, WebhookController],
  providers: [OrderService, OrderRepository],
  exports: [OrderService],
})
export class OrderModule {}
