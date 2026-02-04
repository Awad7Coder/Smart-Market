import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  JoinColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { Vendor } from './vendor.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column('text', { nullable: true })
  description?: string;

  @Column('decimal', {
    precision: 10, 
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number(value),
    },
  })
  price: number;

  @Column({ default: 0 })
  stock: number;

  @Column({ nullable: true })
  image: string

  @Column({ default: true })
  isActive: boolean;


  @ManyToOne(() => Category, category => category.products, {
    nullable: false,
    onDelete: 'RESTRICT', 
  })
  category: Category;

  @Column() 
  categoryId: string;

  @ManyToOne(() => Vendor, (vendor) => vendor.products, {
    nullable: true,
    onDelete: 'CASCADE', 
  })
  @JoinColumn({ name: 'vendorId' })
  vendor: Vendor;

  @Column({ nullable: true }) 
  vendorId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;



  // constructor(product: Partial<Product>) {
  //   Object.assign(this, product);
  // } ==> useful for Unit Testing + Mapping  https://gemini.google.com/share/8e7b6c48cc8d
}
