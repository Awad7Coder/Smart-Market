import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiParam, ApiOkResponse, ApiCreatedResponse, ApiBearerAuth, ApiForbiddenResponse } from "@nestjs/swagger";
import { CategoryService } from "./category.service";
import type { Request } from "express";
import { PaginationQueryDto } from "src/common/utils/pagination/dto/panigtion-query.dto";
import { Roles } from "src/common/decorators/role.decorator";
import { CreateCategoryDto } from "./dto/category.dto";
import { RolesGuard } from "src/common/guards/role.guard";
import { UpdateCategoryDto } from "./dto/update-category.dto";
import { Public } from "src/common/decorators/public.decorator";
import { UserRole } from "src/database/entities/user.entity";

@ApiTags('categories')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  @Public()
  @Get()
  @ApiOperation({ summary: "List all categories", description: "Publicly accessible with pagination." })
  @ApiOkResponse({ description: "Returns a paginated list of categories." })
  findAll(
    @Query() dto: PaginationQueryDto,
    @Req() req: Request,
  ) {
    const baseUrl = `${req.protocol}://${req.get('host')}${req.path}`;
    return this.categoryService.findAllCategories(dto, baseUrl);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: "Get category by slug" })
  @ApiParam({ name: 'slug', example: 'electronics', description: 'The URL-friendly name of the category' })
  findOne(@Param('slug') slug: string) {
    return this.categoryService.findOneBySlug(slug);
  }

  @Post()
  @ApiOperation({ summary: "Create a new category (Admin Only)" })
  @ApiCreatedResponse({ description: "Category created successfully." })
  @ApiForbiddenResponse({ description: "Only admins can perform this action." })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoryService.createCategory(dto);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Update a category (Admin Only)" })
  @ApiParam({ name: 'id', description: 'The UUID of the category' })
  @ApiOkResponse({ description: "Category updated." })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoryService.updateCategory(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: "Delete a category (Admin Only)" })
  @ApiParam({ name: 'id', description: 'The UUID of the category to remove' })
  remove(@Param('id') id: string) {
    return this.categoryService.removeCategory(id);
  }
}