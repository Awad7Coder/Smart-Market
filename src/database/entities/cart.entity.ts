import { Entity, PrimaryGeneratedColumn, OneToMany, ManyToOne, CreateDateColumn, UpdateDateColumn, Column } from 'typeorm';
import { User } from './user.entity';
import { CartItem } from './cart-item.entity';


@Entity('carts')
export class Cart {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({
        type: 'varchar',
        default: 'active' 
    })
    status: string;
    // Each user has one active cart (or many historical ones)
    // https://gemini.google.com/share/72f1bb99f216 explain why many to one 
    @ManyToOne(() => User, (user) => user.carts)
    user: User;

    @OneToMany(() => CartItem, (cartItem) => cartItem.cart, { cascade: true })
    items: CartItem[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}

/** The cascade idea : 
 * What does { cascade: true } do?
cascade: true is like a "Follow the Leader" command for your database.
Without Cascade: If you create a Cart and 3 CartItems, you have to call repo.save(item1), repo.save(item2), repo.save(item3), and then repo.save(cart). (4 saves).
With Cascade: You just put the items inside the cart.items array and call repo.save(cart). TypeORM will automatically save all the items for you. (1 save).
Warning: Only use cascade on "Owned" relationships. A Cart owns its items. If the cart is deleted, the items should be deleted too.
 * 
 */