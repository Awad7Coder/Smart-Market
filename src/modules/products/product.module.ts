import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../../database/entities/product.entity';
import { Category } from '../../database/entities/category.entity';
import { CategoryRepository } from '../categories/category.repository';
import { PaginationModule } from 'src/common/utils/pagination/pagination.module';
import { ProductsController } from './product.controller';
import { ProductRepository } from './product.repository';
import { ProductsService } from './product.service';
import { Vendor } from 'src/database/entities/vendor.entity';
import { VendorRepository } from '../vendors/vendor.repository';
import { VendorModule } from '../vendors/vendor.module';
import { ProductsCacheProxyService } from './data-access/products-cache.proxy';
import { FilesModule } from '../files/file.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Category, Vendor]),
    PaginationModule,
    VendorModule,
    FilesModule,
  ],
  controllers: [ProductsController],
  providers: [
    ProductsService,
    ProductRepository,
    CategoryRepository,
    VendorRepository,
    {
      provide: 'IProductsService',
      useClass: ProductsCacheProxyService,
    },
  ],
  exports: ['IProductsService', ProductRepository],
})
export class ProductsModule { }