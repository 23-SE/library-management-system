import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Matches, Min } from 'class-validator';

export class CreateBookDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  author: string;

  // strip hyphens and spaces, then require 10 or 13 digits
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/[-\s]/g, '') : value))
  @Matches(/^\d{10}(\d{3})?$/, { message: 'isbn must be 10 or 13 digits' })
  isbn: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUrl()
  coverUrl?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  totalCopies?: number;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  genreId: number;
}