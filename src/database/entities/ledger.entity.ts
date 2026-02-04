// import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

// @Entity()
// export class Ledger {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column()
//   referenceId: string; // orderId or paymentId

//   @Column({
//     type: 'enum',
//     enum: LedgerType, // DEBIT / CREDIT
//   })
//   type: LedgerType;

//   @Column()
//   amount: number;

//   @Column()
//   currency: string;

//   @Column()
//   balanceAfter: number;

//   @CreateDateColumn()
//   createdAt: Date;
// }
