import { Controller, Post, Get, Body, Param, UseGuards, Delete } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/cart.dto';
import { RolesGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role.decorator';
import { UserRole } from 'src/database/entities/user.entity';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('cart')
@Controller('cart')
export class CartController {
    constructor(private readonly cartService: CartService) { }

    @Post("/items")
    @ApiOperation({ summary: 'Add an item to the shopping cart' })
    @ApiCreatedResponse({ description: 'Item added to cart successfully.' })
    async addToCart(
        @Body() dto: AddToCartDto,
    ) {
        return this.cartService.addItemToCart(dto.userId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Retrieve the cart for a specific user' })
    @ApiParam({ name: 'userId', description: 'The UUID of the user' })
    @ApiOkResponse({ description: 'Returns the current cart state.' })
    async getMyCart(@Param('userId') userId: string) {
        return this.cartService.getCart(userId);
    }

    @ApiBearerAuth()
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    @Get('/admin/carts/{userId}')
    @ApiOperation({ summary: 'Admin access to any user cart' })
    @ApiParam({ name: 'userId', description: 'The UUID of the user whose cart you want to view' })
    async adminGetUserCart(@Param('userId') userId: string) {
        return this.cartService.getCart(userId);
    }

    @Delete()
    @ApiOperation({ summary: 'Clear all items from the cart' })
    @ApiParam({ name: 'userId', description: 'The UUID of the user' })
    @ApiOkResponse({ description: 'Cart emptied.' })
    async clear(@Param('userId') userId: string) {
        return this.cartService.clearCart(userId);
    }
}