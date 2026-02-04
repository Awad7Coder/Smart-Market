import { IsInt, IsNotEmpty, IsPositive, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddToCartDto {
  @ApiProperty({
    description: 'The UUID of the user owning the cart',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;
  
  @ApiProperty({
    description: 'The UUID of the product to add',
    example: 'd290f1ee-6c54-4b01-90e6-d701748f0851',
  })
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'Number of items to add. Must be at least 1',
    example: 1,
    minimum: 1, 
  })
  @IsInt()
  @IsPositive() 
  @Min(1)
  quantity: number;
}