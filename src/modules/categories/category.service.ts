import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CategoryRepository } from "./category.repository";
import { PaginationProvider } from "src/common/utils/pagination/pagination.provider";
import { PaginationQueryDto } from "src/common/utils/pagination/dto/panigtion-query.dto";
import { CreateCategoryDto } from "./dto/category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";
import slugify from 'slugify';

@Injectable()
export class CategoryService {
  constructor(
    private readonly categoryRepo: CategoryRepository,
    private readonly pagination: PaginationProvider,
  ) { }


  async createCategory(dto: CreateCategoryDto) {
    //   the idea of Slug library : https://gemini.google.com/share/bfe35bc9405c

    let slug = slugify(dto.name, {
      lower: true,
      strict: true,
      trim: true
    });

    const existingCategory = await this.categoryRepo.findBySlug(slug);

    if (existingCategory) {
      const uniqueSuffix = Math.random().toString(36).substring(2, 5);
      slug = `${slug}-${uniqueSuffix}`;
    }

    try {
      return await this.categoryRepo.create({
        ...dto,
        slug,
      });
    } catch (error) {
      throw new ConflictException(`The category "${dto.name}" already exists.
                                   Please use a different name or update the existing category.`);
    }
  }

  async findAllCategories(
    dto: PaginationQueryDto,
    baseUrl: string,
  ) {
    return this.pagination.paginate(
      dto,
      this.categoryRepo.rawRepo,
      baseUrl,
      {
        where: { isActive: true },
      },
      ['createdAt', 'name'], 
    );
  }

  async findOneBySlug(slug: string) {
    const category = await this.categoryRepo.findBySlug(slug);
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async updateCategory(id: string, dto: UpdateCategoryDto) {
    const category = await this.categoryRepo.findById(id);
    if (!category) throw new NotFoundException('Category not found');

    if (dto.name && dto.name !== category.name) {
      category.slug = slugify(dto.name, { lower: true, strict: true });
    }

    Object.assign(category, dto);

    return this.categoryRepo.update(category);
  }

  async removeCategory(id: string) {
    const result = await this.categoryRepo.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('Category not found');
    }

    return { message: 'Category removed successfully' };
  }
}

  /**Object.assign → entity world
  update() → SQL world
  They do not belong together. */
  // If you touch the entity object → you must call save()

/**Summary of the "SQL vs Entity" Note
Your comment about Object.assign vs update() is very smart:
Object.assign → entity world / update() → SQL world. They do not belong together.
You are right. * When you use repo.save(entity): TypeORM checks the object, sees the id, and runs an UPDATE query. This is great because it triggers @BeforeUpdate hooks and listeners.
When you use repo.update(id, data): TypeORM sends a direct SQL command to the DB. It is faster, but it ignores your Entity logic and hooks.
Recommendation: Stick with repo.save() (your update method in the repo) for categories and products to ensure your slugs and timestamps are always handled correctly. */