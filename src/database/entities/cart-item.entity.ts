import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Cart } from './cart.entity';
import { Product } from './product.entity';

@Entity('cart_items')
export class CartItem {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ default: 1 })
    quantity: number;

    @ManyToOne(() => Cart, (cart) => cart.items, { onDelete: 'CASCADE' })
    cart: Cart;

    @ManyToOne(() => Product)
    product: Product;
}

/**Why a new entity instead of @JoinTable?
You are exactly right. We created CartItem instead of using a simple @JoinTable because of the quantity column.
Simple @JoinTable: Creates a "hidden" table that only has two columns: productId and cartId. You cannot add "Quantity," "Discount," or "AddedAt" to this table.
Manual Join Entity (CartItem): Allows you to treat the relationship as its own object. In a Smart Market, you always need to know how many of an item is being bought. */


// the idea of cart and cartItem ===> https://gemini.google.com/share/262d408842ee