import { IsNotEmpty, IsString, IsNumber, IsOptional, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Wireless Headphones', description: 'The name of the product' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'High-quality noise-canceling headphones', description: 'Detailed product info' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 99.99, description: 'Price in USD' })
  @Type(() => Number) 
  @IsNumber()
  price: number;

  @ApiPropertyOptional({ example: 50, description: 'Initial stock quantity' })
  @Type(() => Number) 
  @IsNumber()
  @IsOptional()
  stock?: number;

  @ApiProperty({ example: 'uuid-of-category', description: 'The ID of the category this product belongs to' })
  @IsUUID()
  @IsNotEmpty()
  categoryId: string;
  
  @ApiPropertyOptional({ example: 'uuid-of-vendor' })
  @IsOptional()
  @IsUUID()
  vendorId?: string;

  @ApiProperty({ type: 'string', format: 'binary', description: 'Product image file upload' })
  @IsOptional() 
  @IsString()
  image?: any; 
}