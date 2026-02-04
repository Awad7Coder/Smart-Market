// import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
// import { Order } from "./order.entity";

// @Entity()
// export class Payment {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @ManyToOne(() => Order)
//   order: Order;

//   @Column()
//   amount: number;

//   @Column()
//   currency: string;

//   @Column()
//   psp: 'stripe' | 'paymob';

//   @Column({ nullable: true })
//   pspPaymentId: string; // returned by PSP

//   @Column({
//     type: 'enum',
//     enum: PaymentStatus,
//     default: PaymentStatus.CREATED,
//   })
//   status: PaymentStatus;

//   @Column({ nullable: true })
//   idempotencyKey: string;

//   @CreateDateColumn()
//   createdAt: Date;
// }
