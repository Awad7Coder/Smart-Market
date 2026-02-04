import { IsString, IsNotEmpty, IsOptional, Matches } from 'class-validator';

export class CreateVendorDto {

  @IsString()
  @IsNotEmpty()
  storeName: string;

  @IsString()
  @IsOptional()
  @Matches(/^[a-z0-9-]+$/, { message: 'Slug must be lowercase and use hyphens' })
   slug?: string;

  @IsString()
  @IsOptional()
  description?: string;
}