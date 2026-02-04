import { Injectable } from '@nestjs/common';
import { Vendor } from 'src/database/entities/vendor.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class VendorRepository {
  private repo: Repository<Vendor>;

  constructor(private dataSource: DataSource) {  
    this.repo = this.dataSource.getRepository(Vendor);
  }

  // Create a new store
  /** async create(...): Promise<Vendor> ==> 
   * DB operations are async
    TypeORM returns a Promise
    TypeScript needs to know the return type */

  async create(vendorData: Partial<Vendor>): Promise<Vendor> {
    const vendor = this.repo.create(vendorData);
    return this.repo.save(vendor);
  }

  /**repo.create()
       Does NOT touch the database
       Creates an Entity instance
      Applies:
      default values
      entity hooks
      class transformers
      Think:
      “Prepare the object”

      repo.save()
       Talks to DB
      INSERT or UPDATE depending on state */

  async findBySlug(slug: string): Promise<Vendor | null> {
    return this.repo.findOne({
      where: { slug },
      relations: ['products'], 
    });
  }

  async findByUserId(userId: string): Promise<Vendor | null> {
    return this.repo.findOne({
      where: { userId },
    });
  }
  /**Since you added @Column() userId: string, you can query it directly. This is slightly cleaner and more performant because TypeORM doesn't have to "map" the relation object */

}