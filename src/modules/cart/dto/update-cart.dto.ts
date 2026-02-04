import { IsInt, IsNotEmpty, IsOptional, IsPositive, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCartDto {
    @ApiProperty({
        description: 'The UUID of the product to update',
        example: 'd290f1ee-6c54-4b01-90e6-d701748f0851',
    })
    @IsUUID()
    @IsOptional()
    @IsNotEmpty()
    productId?: string;

    @ApiProperty({
        description: 'New quantity for the item',
        example: 2,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    @Min(1)
    quantity: number;
}