import { PaginationQueryDto } from 'src/common/utils/pagination/dto/panigtion-query.dto';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { JwtPayload } from 'src/modules/auth/dto/jwtpayload.dto';

export interface IProductsService {
  findAll(dto: PaginationQueryDto, baseUrl: string): Promise<any>;
  findBySlug(slug: string): Promise<any>;
  findAllByVendor(vendorId: string): Promise<any>;
  
  createProduct(dto: CreateProductDto, user: JwtPayload): Promise<any>;
  update(id: string, dto: UpdateProductDto, user: JwtPayload): Promise<any>;
  delete(id: string, user: JwtPayload): Promise<any>;
}
