import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProductRepository } from './product.repository';
import { CategoryRepository } from '../categories/category.repository';
import { PaginationProvider } from 'src/common/utils/pagination/pagination.provider';
import { PaginationQueryDto } from 'src/common/utils/pagination/dto/panigtion-query.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import slugify from 'slugify';
import { VendorRepository } from '../vendors/vendor.repository';
import { nanoid } from 'nanoid';
import { JwtPayload } from '../auth/dto/jwtpayload.dto';
import { Product } from 'src/database/entities/product.entity';
import { UserRole } from 'src/database/entities/user.entity';
import { Vendor } from 'src/database/entities/vendor.entity';
import { IProductsService } from './data-access/products.interface';
import { FilesService } from '../files/file.service';


@Injectable()
export class ProductsService implements IProductsService {
  constructor(
    private readonly productRepo: ProductRepository,
    private readonly categoryRepo: CategoryRepository,
    private readonly pagination: PaginationProvider,
    private readonly vendorRepo: VendorRepository,
    private readonly filesService: FilesService,

  ) { }

  // --- HELPERS ---
  private async generateUniqueSlug(name: string, tries = 5) {
    const base = slugify(name, { lower: true, strict: true });
    for (let i = 0; i < tries; i++) {
      const suffix = nanoid(4).toLowerCase();
      const candidate = `${base}-${suffix}`;
      const exists = await this.productRepo.findOne({ where: { slug: candidate } });
      if (!exists) return candidate;
    }
    return `${base}-${Date.now().toString(36)}`;
  }

  private async getVendorIdForUser(userId: string): Promise<string> {
    const vendor = await this.vendorRepo.findByUserId(userId);
    if (!vendor) {
      throw new BadRequestException('You do not have a vendor profile yet.');
    }
    return vendor.id;
  }

  private async ensureVendorOwnership(productId: string, userId: string): Promise<Product> {
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundException('Product not found');

    const vendorId = await this.getVendorIdForUser(userId);

    if (product.vendorId !== vendorId) {
      throw new ForbiddenException('You do not own this product');
    }
    return product;
  }

  // Core Methods
  private async getProductForUser(id: string, user: JwtPayload): Promise<Product> {
    if (user.role === UserRole.ADMIN) {
      const product = await this.productRepo.findById(id);
      if (!product) throw new NotFoundException('Product not found');
      return product;
    }
    return this.ensureVendorOwnership(id, user.sub);
  }

  async createProduct(dto: CreateProductDto, user: JwtPayload) {
    if (user.role !== UserRole.VENDOR && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only vendors or admins can create products');
    }

    let finalVendorId: string;

    if (user.role === UserRole.ADMIN) {
      if (!dto.vendorId) {
        throw new BadRequestException('Admin must provide a vendorId in the request body');
      }
      finalVendorId = dto.vendorId;
    } else {
      finalVendorId = await this.getVendorIdForUser(user.sub);
    }

    const category = dto.categoryId
      ? await this.categoryRepo.findById(dto.categoryId)
      : null;

    if (dto.categoryId && !category) {
      throw new NotFoundException('Category not found');
    }

    const { vendorId, ...productData } = dto;
    const slug = await this.generateUniqueSlug(dto.name);

    return this.productRepo.save(
      this.productRepo.create({
        ...productData,
        slug,
        vendor: { id: finalVendorId } as Vendor,
        ...(category && { category }),
      }),
    );
  }

  async findAll(dto: PaginationQueryDto, baseUrl: string) {
    return this.pagination.paginate(
      dto,
      this.productRepo,
      baseUrl,
      { relations: ['category', 'vendor'] },
      ['createdAt', 'price', 'name'],
    );
  }

  async findAllByVendor(vendorId: string) {
    return this.productRepo.find({
      where: { vendor: { id: vendorId } },
      order: { createdAt: 'DESC' }
    });
  }

  async findBySlug(slug: string) {
    const product = await this.productRepo.findOne({
      where: { slug },
      relations: ['category', 'vendor'],
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async findOne(id: string) {
    const product = await this.productRepo.findById(id);
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, dto: UpdateProductDto, user: JwtPayload) {
    const product = await this.getProductForUser(id, user);

    if (dto.name && dto.name !== product.name) {
      product.slug = await this.generateUniqueSlug(dto.name);
    }

    const { categoryId, ...safeData } = dto;

    if (categoryId) {
      product.category = { id: categoryId } as any;
    }

    Object.assign(product, safeData);
    return this.productRepo.save(product);
  }

  async updateStock(id: string, stock: number, user: JwtPayload) {
    const product = await this.getProductForUser(id, user);
    product.stock = stock;
    return this.productRepo.save(product);
  }

  async delete(id: string, user: JwtPayload) {
    const product = await this.getProductForUser(id, user);
    if (product.image) {
      await this.filesService.deleteImage(product.image);
    }
    await this.productRepo.remove(product);
    return { message: 'Product and associated image deleted successfully' };
  }

}