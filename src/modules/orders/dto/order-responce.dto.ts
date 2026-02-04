import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class OrderItemDto {
  @ApiProperty({ example: 'Wireless Mouse' })
  productName: string;

  @ApiProperty({ example: 2 })
  quantity: number;

  @ApiProperty({ example: 25.99 })
  priceAtPurchase: number;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  thumbnail: string;
}

export class OrderResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 150.50 })
  totalPrice: number;

  @ApiProperty({ example: 'Pending', enum: ['Pending', 'Completed', 'Cancelled'] })
  status: string;

  @ApiProperty({ example: '2023-10-27T10:00:00Z' })
  createdAt: Date;

  @ApiPropertyOptional({ example: '2023-10-27T10:05:00Z', nullable: true })
  paidAt?: Date | null;

  @ApiProperty({ example: 'Stripe' })
  paymentMethod: string;

  @ApiProperty({ type: [OrderItemDto], description: 'List of products in the order' })
  items: OrderItemDto[];
}