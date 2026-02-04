import { Module } from "@nestjs/common";
import { CategoryController } from "./category.controller";
import { PaginationModule } from "src/common/utils/pagination/pagination.module";
import { CategoryService } from "./category.service";
import { CategoryRepository } from "./category.repository";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Category } from "src/database/entities/category.entity";

@Module({
    imports:[PaginationModule,TypeOrmModule.forFeature([Category]),], //ForFeature([Category]) ==> https://gemini.google.com/share/7edebfc90a67
    exports:[],
    providers:[CategoryService,CategoryRepository],
    controllers:[CategoryController]
})
export class CategoryModule{}
