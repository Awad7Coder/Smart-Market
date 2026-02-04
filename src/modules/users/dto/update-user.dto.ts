import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateUserDto {
    @ApiPropertyOptional({ example: 'newemail@example.com' })
    email?: string;

    @ApiPropertyOptional({ example: 'NewSecurePass123' })
    password?: string;

}