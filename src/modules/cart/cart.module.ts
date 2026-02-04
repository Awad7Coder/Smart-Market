import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartService } from './cart.service';
import { CartRepository } from './cart.repository';
import { Cart } from 'src/database/entities/cart.entity';
import { CartItem } from 'src/database/entities/cart-item.entity';
import { CartController } from './cart.controller';
import { ProductsModule } from '../products/product.module';
import { User } from 'src/database/entities/user.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Cart, CartItem, User]),
        ProductsModule,
    ],
    controllers: [CartController],
    providers: [CartService, CartRepository],
    exports: [CartService, CartRepository] 
})
export class CartModule { }