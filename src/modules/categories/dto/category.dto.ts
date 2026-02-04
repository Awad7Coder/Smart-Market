import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ 
    example: 'Electronics', 
    description: 'The unique name of the category' 
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ 
    example: 'Devices, gadgets, and hardware', 
    description: 'A brief description of the category' 
  })
  @IsOptional()
  @IsString()
  description?: string;
}