import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager'; // Import Cache type directly from the lib
import { IProductsService } from './products.interface';
import { ProductsService } from '../product.service';
import { PaginationQueryDto } from 'src/common/utils/pagination/dto/panigtion-query.dto';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { JwtPayload } from 'src/modules/auth/dto/jwtpayload.dto';

const LIST_TTL = 60 * 1000;
const DETAIL_TTL = 300 * 1000;

@Injectable()
export class ProductsCacheProxyService implements IProductsService {
    private readonly logger = new Logger(ProductsCacheProxyService.name);

    constructor(
        @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
        @Inject(forwardRef(() => ProductsService))
        private readonly realService: ProductsService,
    ) { }

    private getRedisClient() {
        const cm = this.cacheManager as any;
        return cm.client || (cm.store ? cm.store.client : null);
    }

    async findBySlug(slug: string) {
        const cacheKey = `product:details:${slug}`;

        const cached = await this.cacheManager.get(cacheKey);
        if (cached) {
            this.logger.debug(`[CACHE HIT] ${cacheKey}`);
            return cached;
        }

        this.logger.debug(`[CACHE MISS] Fetching from DB...`);
        const product = await this.realService.findBySlug(slug);

        if (product) {
            await this.cacheManager.set(cacheKey, product, DETAIL_TTL);
        }
        return product;
    }

    async findAll(dto: PaginationQueryDto, baseUrl: string) {
        const cacheKey = `products:list:${JSON.stringify(dto)}`;
        const cached = await this.cacheManager.get(cacheKey);

        if (cached) {
            this.logger.debug(`[CACHE HIT] List`);
            return cached;
        }

        const result = await this.realService.findAll(dto, baseUrl);
        await this.cacheManager.set(cacheKey, result, LIST_TTL);
        return result;
    }

    private async invalidateListCache() {
        const client = this.getRedisClient();
        if (!client) return;
        const pattern = '*products:list:*';
        this.logger.debug(`Searching for keys with pattern: ${pattern}`);

        let count = 0;
        for await (const key of client.scanIterator({ MATCH: pattern, COUNT: 100 })) {
            await client.del(key);
            this.logger.debug(` Invalidated: ${key}`);
            count++;
        }

        if (count === 0) {
            this.logger.warn(` No keys found. Try running 'KEYS *' in Redis to see the exact names.`);
        }
    }



    async createProduct(dto: CreateProductDto, user: JwtPayload) {
        const res = await this.realService.createProduct(dto, user);
        await this.invalidateListCache();
        return res;
    }


    async update(id: string, dto: UpdateProductDto, user: JwtPayload) {
        const res = await this.realService.update(id, dto, user);
        await this.invalidateListCache();
        if (res?.slug) await this.cacheManager.del(`product:details:${res.slug}`);
        return res;
    }

    async delete(id: string, user: JwtPayload) {
        const res = await this.realService.delete(id, user);
        await this.invalidateListCache();
        return res;
    }

    async findAllByVendor(vendorId: string) {
        return this.realService.findAllByVendor(vendorId);
    }
}