import {Type} from 'class-transformer';
import {IsIn, IsInt, IsOptional, Max, Min} from 'class-validator';

export class ListBooksDto {
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  genreId?: number;

  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @Max(100)
  @Min(1)
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  limit?: number =10;

  @IsOptional()
  @Type(() => String)
  search?: string;

  @IsOptional()
  @IsIn(['title', 'author'])
  sortBy?: 'title' | 'author';
}
