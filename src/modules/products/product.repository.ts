import { Injectable } from '@nestjs/common';
import { DataSource, FindOneOptions, Repository } from 'typeorm';
import { Product } from '../../database/entities/product.entity';

@Injectable()
export class ProductRepository extends Repository<Product> {
  constructor(dataSource: DataSource) {
    super(Product, dataSource.createEntityManager());
  }

  createProduct(data: Partial<Product>) {
    const product = this.create(data);
    return this.save(product);
  }

  async findById(
    id: string,
    options?: FindOneOptions<Product>,
  ): Promise<Product | null> {
    return this.findOne({
      where: { id },
      ...options,
    });
  }

  async findByVendor(vendorId: string): Promise<Product[]> {
    return this.find({
      where: { vendorId },
    });
  }


  async deleteById(id: string) {
    return this.delete(id);
  }
}
