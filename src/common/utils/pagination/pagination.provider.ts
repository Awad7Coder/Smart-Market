import { Inject, Injectable } from '@nestjs/common';
import { PaginationQueryDto } from './dto/panigtion-query.dto';
import { FindManyOptions, FindOptionsOrder, ObjectLiteral, Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import type { Request } from 'express';
import { Paginated } from './dto/pagination.interface';

@Injectable()
export class PaginationProvider {
    async paginate<T extends ObjectLiteral>(
        dto: PaginationQueryDto,
        repository: Repository<T>,
        baseUrl: string,
        options?: FindManyOptions<T>, //This is TypeORM filtering / config

        /**What inside findOption : 
         * {
                where: { isActive: true },
                relations: ['user'],
                select: ['id', 'name'],
                order: { createdAt: 'DESC' }
                }
         */

        allowedOrderFields: string[] = [],
        /**This is your security gate 
            It ensures:
            User cannot sort by random DB fields
            User cannot inject invalid column names */

    ): Promise<Paginated<T>> {

        const safePage = Math.max(dto.page || 1, 1);
        const take = Math.min(Math.max(dto.limit || 10, 1), 50);
        const skip = (safePage - 1) * take;

        // https://chatgpt.com/s/t_695617c62efc81919b71130c70d1b839
        const findOptions: FindManyOptions<T> = {
            ...options,
            skip,
            take,
        };

        if (
            dto.orderBy &&
            allowedOrderFields.includes(dto.orderBy)
        ) {
            findOptions.order = {
                [dto.orderBy]: dto.order,
            } as FindOptionsOrder<T>;
        }

        const [data, totalItems] =
            await repository.findAndCount(findOptions);

        const totalPages = Math.max(
            Math.ceil(totalItems / take),
            1,
        );

        return {
            data,
            meta: {
                itemPerPage: take,
                totalItems,
                currentPage: safePage,
                totalPage: totalPages,
            },
            links: {
                first: `${baseUrl}?limit=${take}&page=1`,
                last: `${baseUrl}?limit=${take}&page=${totalPages}`,
                current: `${baseUrl}?limit=${take}&page=${safePage}`,
                next:
                    safePage < totalPages
                        ? `${baseUrl}?limit=${take}&page=${safePage + 1}`
                        : null,
                previous:
                    safePage > 1
                        ? `${baseUrl}?limit=${take}&page=${safePage - 1}`
                        : null,
            },
        };
    }
}
