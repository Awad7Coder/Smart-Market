import { Controller, Get, Post, Patch, Delete, Param, Body, Query, Req, UseGuards, Inject, UseInterceptors, UploadedFile, } from '@nestjs/common';
import type { Request as ExpressRequest } from 'express';
import { Roles } from 'src/common/decorators/role.decorator';
import { RolesGuard } from 'src/common/guards/role.guard';
import { PaginationQueryDto } from 'src/common/utils/pagination/dto/panigtion-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/dto/jwtpayload.dto';
import { UserRole } from 'src/database/entities/user.entity';
import { VendorService } from '../vendors/vendor.service';
import type { IProductsService } from './data-access/products.interface';
import { FilesService } from '../files/file.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('products')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Controller('products')
export class ProductsController {
    constructor(
        @Inject('IProductsService')
        private readonly productsService: IProductsService,
        private readonly vendorService: VendorService,
        private readonly filesService: FilesService,
    ) { }

    @Public()
    @Get()
    @ApiOperation({ summary: "Get All Products with pagination" })
    @ApiOkResponse({ description: "Returns a paginated list of products" })
    findAll(@Query() dto: PaginationQueryDto, @Req() req: ExpressRequest) {
        const baseUrl = `${req.protocol}://${req.get('host')}${req.path}`;
        return this.productsService.findAll(dto, baseUrl);
    }

    @Public()
    @Get('slug/{slug}')
    @ApiOperation({ summary: "Get a product by its URL slug" })
    @ApiParam({ name: 'slug', description: 'The unique URL-friendly string for the product' })
    findBySlug(@Param('slug') slug: string) {
        return this.productsService.findBySlug(slug);
    }

    @Get('my-products')
    @ApiOperation({ summary: "Get products belonging to the logged-in vendor" })
    @Roles(UserRole.VENDOR)
    async getMyProducts(@CurrentUser() user: JwtPayload) {
        const vendor = await this.vendorService.getVendorByUserId(user.sub);
        return this.productsService.findAllByVendor(vendor.id);
    }

    @Post()
    @Roles(UserRole.VENDOR, UserRole.ADMIN)
    @ApiConsumes('multipart/form-data') 
    @ApiOperation({ summary: "Create a new product (Vendors Only)" })
    @ApiCreatedResponse({ description: "Product successfully created" })
    @UseInterceptors(FileInterceptor('image'))
    async addProduct(
        @Body() dto: CreateProductDto,
        @CurrentUser() user: JwtPayload,
        @UploadedFile() file: Express.Multer.File
    ) {
        const imageUrl = await this.filesService.uploadImage(file);
        return this.productsService.createProduct({ ...dto, image: imageUrl }, user);
    }

    @Patch(':id')
    @UseInterceptors(FileInterceptor('image'))
    @Roles(UserRole.ADMIN, UserRole.VENDOR)
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: "Update an existing product" })
    @ApiParam({ name: 'id', description: 'The product UUID' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateProductDto,
        @CurrentUser() user: JwtPayload,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        if (file) {
            const imageUrl = await this.filesService.uploadImage(file);
            dto.image = imageUrl;
        }
        return this.productsService.update(id, dto, user);
    }

    @Delete(':id')
    @Roles(UserRole.ADMIN, UserRole.VENDOR)
    @ApiOperation({ summary: "Delete a product" })
    @ApiParam({ name: 'id', description: 'The product UUID' })
    async delete(
        @Param('id') id: string,
        @CurrentUser() user: JwtPayload
    ) {
        return await this.productsService.delete(id, user);
    }
}
