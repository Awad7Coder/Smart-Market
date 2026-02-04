import { IsIn, IsOptional, IsPositive } from "class-validator";

export class PaginationQueryDto {
    @IsOptional()
    @IsPositive()
    limit?: number = 10;

    @IsOptional()
    @IsPositive()
    page?: number = 1;

    @IsOptional()
    orderBy?: string;

    @IsOptional()
    sortBy?: string;

    @IsOptional()
    @IsIn(['ASC', 'DESC'])
    order: 'ASC' | 'DESC' = 'DESC';
}