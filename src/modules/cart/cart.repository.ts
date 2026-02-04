import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm'; 
import { Cart } from 'src/database/entities/cart.entity';
import { CartItem } from 'src/database/entities/cart-item.entity';

@Injectable()
export class CartRepository {
  constructor(
    @InjectRepository(Cart)
    private readonly repo: Repository<Cart>,
    private readonly dataSource: DataSource 
  ) {}

  async findUserCart(userId: string) {
    return this.repo.findOne({
      where: {
        user: { id: userId },
        status: 'active'
      },
      relations: ['user','items', 'items.product'],
    });
  }

  async create(userId: string) {
    const cart = this.repo.create({ 
        user: { id: userId },
        status: 'active' 
    });
    return this.repo.save(cart);
  }

  async save(cart: Cart) {
    return this.repo.save(cart);
  }

  async removeItems(items: CartItem[]) {
    return this.dataSource.getRepository(CartItem).remove(items);
  }
}