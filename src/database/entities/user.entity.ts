import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Cart } from './cart.entity';
import { Order } from './order.entity';

export enum UserRole {
  ADMIN = 'ADMIN',
  VENDOR = 'VENDOR',
  USER = 'USER'
}
// export type UserRoleType = "admin" | "user" ,

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole

  @Column({ nullable: true })
  refreshToken: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Cart, (cart) => cart.user) // Arrow Function Property Map
  carts: Cart[];

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[]
}
/**Think of it like a Two-Way Bridge:
In the Cart entity, you have user.
TypeORM asks: "Okay, I'm in the Cart file... how do I find myself in the User file?"
You answer: "Look for the carts property in the User file." (user) => user.carts
When to use it: Always use it when you want a Bi-directional relationship (meaning you can ask a User for their carts, AND ask a Cart for its user). */

/**“This entity has many Carts
and the Cart entity points back to me using its user property.” */


/**What happens if you REMOVE the arrow function?
You get a unidirectional relation.
Example:
@ManyToOne(() => User)
user: User;
This is VALID.
But now:
User does NOT know about Cart
You cannot do user.cart
You cannot load inverse relations
Sometimes this is intentional 👍 */


/**When SHOULD you use (x) => x.y?
Use it when:
you want bidirectional relations
you want relations: ['user', 'user.cart']
you want navigation from both sides
Don’t use it when:
you only need one direction
you want simpler entities */