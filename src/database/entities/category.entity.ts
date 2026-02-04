import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Product } from './product.entity';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Product, product => product.category)
  products: Product[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

// about duplicated slug : ===> 
/**If the duplicate is...,Use...,Response
A User Error (They forgot it exists),409 Conflict,"""This category already exists. Please edit the existing one."""
A Natural Occurrence (Common names),Auto-Increment,Silently create name-1.
Security Sensitive (Emails/IDs),409 Conflict,"""Email already in use.
""" */
