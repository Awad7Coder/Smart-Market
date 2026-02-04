import { IsNotEmpty, IsString, IsEmail, IsEnum } from "class-validator";
import { UserRole } from "../../../database/entities/user.entity"; // Import your enum
import { ApiProperty } from "@nestjs/swagger";

export class CreateUserDto {
    @ApiProperty({ 
        example: 'user@example.com', 
        description: 'The unique email address of the user' 
    })
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({ 
        example: 'StrongPassword123!', 
        description: 'User password',
        format: 'password' 
    })
    @IsString()
    @IsNotEmpty()
    password: string;

    @ApiProperty({ 
        enum: UserRole, 
        example: UserRole.USER,
        description: 'The role assigned to the user' 
    })
    @IsEnum(UserRole, {
        message: "Role must be user, admin, or Vendor"
    })
    @IsNotEmpty()
    role: UserRole;

    
}