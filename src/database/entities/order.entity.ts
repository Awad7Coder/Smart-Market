import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { OrderItem } from './order-items.entity';

/**
 * Order Entity with Payment Method Support
 * 
 * Location: src/database/entities/order.entity.ts
 * 
 * CHANGES FROM PREVIOUS VERSION:
 * - Added paymentMethod column to track which payment provider was used
 * - Added paymentSessionId to store the payment session/order ID
 */
@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order, {
    cascade: true,
    eager: true,
  })
  orderItems: OrderItem[];

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'total_price' })
  totalPrice: number;

  @Column({
    type: 'enum',
    enum: ['pending', 'paid', 'cancelled', 'failed'],
    default: 'pending',
  })
  status: string;

  // NEW: Store which payment method was used
  @Column({ name: 'payment_method', default: 'stripe' })
  paymentMethod: string;

  // NEW: Store the payment session/order ID from the provider
  @Column({ name: 'payment_session_id', nullable: true })
  paymentSessionId: string;

  @Column({ name: 'paid_at', type: 'timestamp', nullable: true })
  paidAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}