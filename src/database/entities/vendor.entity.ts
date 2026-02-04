import {
  Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, OneToMany, CreateDateColumn,
  BeforeUpdate,
  BeforeInsert
} from 'typeorm';
import { User } from './user.entity';
import { Product } from './product.entity';
import slugify from 'slugify';


@Entity('vendors')
export class Vendor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  storeName: string;

  @Column({ unique: true })
  slug?: string; // e.g., 'best-tech-shop' for URLs

  

  @Column({ nullable: true })
  description: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' }) //It creates a foreign key column
  user: User;

  @Column({ unique: true })
  userId: string;  // ==> Manual Relation ID Mapping.
  //Adding @Column() userId: string is a best practice for performance because it lets you work with IDs without fetching full objects.

  // A vendor has many products
  @OneToMany(() => Product, (product) => product.vendor)
  products: Product[];

  @CreateDateColumn()
  createdAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  generateSlug() {
    if (this.storeName) {
      this.slug = slugify(this.storeName, { lower: true, strict: true });
    }
  }
}