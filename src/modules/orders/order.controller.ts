import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  Delete,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/order.dto';
import { OrderResponseDto } from './dto/order-responce.dto';
import { ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('orders')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) { }

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process checkout and create an order' })
  @ApiOkResponse({ description: 'Order successfully created.' })
  async createOrder(@Body() dto: CreateOrderDto): Promise<any> {
    return await this.orderService.checkout(dto.userId);
  }


  @Get()
  @ApiOperation({ summary: 'Get all previous orders for a specific user' })
  @ApiParam({ name: 'userId', description: 'The UUID of the user' })
  @ApiOkResponse({ type: [OrderResponseDto], description: 'Returns a list of orders.' })
  async getHistory(@Param('userId') userId: string): Promise<OrderResponseDto[]> {
    return await this.orderService.getHistory(userId);
  }


  @Get('{orderId}')
  @ApiOperation({ summary: 'Get details of a specific order' })
  @ApiParam({ name: 'orderId', description: 'The unique ID of the order' })
  @ApiParam({ name: 'userId', description: 'The owner of the order' })
  @ApiOkResponse({ type: OrderResponseDto })
  async getOrder(
    @Param('orderId') orderId: string,
    @Param('userId') userId: string,
  ): Promise<OrderResponseDto> {
    return await this.orderService.getOrderById(orderId, userId);
  }

  @Delete('{orderId}')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel/Delete an order' })
  @ApiParam({ name: 'orderId', description: 'ID of the order to remove' })
  @ApiNoContentResponse({ description: 'Order successfully deleted.' })
  async cancelOrder(@Param('orderId') orderId: string) {
    await this.orderService.cancelOrder(orderId);
  }
}