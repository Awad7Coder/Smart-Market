import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Category } from "src/database/entities/category.entity";
import { Repository } from "typeorm";

@Injectable()
export class CategoryRepository {
  constructor(
    @InjectRepository(Category) 
    private readonly repo: Repository<Category>,
  ) { }

  get rawRepo() {
    return this.repo;
  }

  create(data: Partial<Category>) {
    return this.repo.save(data);
  }

  findBySlug(slug: string) {
    return this.repo.findOne({ where: { slug } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }


  update(category: Category) {
    return this.repo.save(category);
  }

  /**When would Category (full entity) be used?
  Only in very specific cases:
  Case 1️⃣ You already loaded the entity
  const category = await repo.findOneBy({ id });
  category.name = 'New';
  repo.save(category);
  
  Here:
  category is a real entity instance
  Fully hydrated
  Using Category is fine
  But this is not the usual update pattern. */

  delete(id: string) {
    return this.repo.delete(id);
  }
}

/**DTOs are for the OUTSIDE (request validation)
Repositories are for the INSIDE (database persistence) */
// DTO never talks to database
