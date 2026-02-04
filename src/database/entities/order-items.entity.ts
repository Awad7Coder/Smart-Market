// import { Column, Entity, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
// import { Order } from "./order.entity";
// import { CartItem } from "./cart-item.entity";
// import { Product } from "./product.entity";
// import { Exclude } from "class-transformer";

// @Entity('order_items')
// export class OrderItem {
//     @PrimaryGeneratedColumn('uuid')
//     id: string;

//     // Hard-coded info (The Snapshot)
//     @Column()
//     productName: string; // "iPhone 15"

//     @Column({ nullable: true }) // Allow null in the database
//     productThumbnail?: string;  // Allow undefined in TypeScript  // "https://aws.s3/iphone.jpg"

//     @Column({ type: 'decimal' })
//     priceAtPurchase: number;

//     @Column()
//     quantity: number;

//     // Optional: Keep the ID just for analytics
//     @Column({ nullable: true })
//     productId: string;

//     @ManyToOne(() => Order, (order) => order.orderItems)
//     @Exclude() // <--- This tells NestJS: "Don't include the Order again inside the Item"
//     order: Order;
// }

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';

/**
 * OrderItem Entity
 * 
 * Location: src/database/entities/order-items.entity.ts
 * 
 * CHANGES FROM OLD VERSION:
 * - Added productId column to store reference to original product
 *   This is needed for stock reduction after payment
 */
@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.orderItems, { onDelete: 'CASCADE' })
  order: Order;

  // NEW: Store product ID to reference back to product for stock updates
  @Column({ name: 'product_id' })
  productId: string;

  // Snapshot of product data at time of purchase
  @Column({ name: 'product_name' })
  productName: string;

  @Column({ name: 'product_thumbnail', nullable: true })
  productThumbnail: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'price_at_purchase' })
  priceAtPurchase: number;

  @Column({ type: 'int' })
  quantity: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}