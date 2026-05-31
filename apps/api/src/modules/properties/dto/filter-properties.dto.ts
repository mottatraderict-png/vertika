import { IsOptional, IsString, IsNumber, IsInt, IsBoolean, IsEnum } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export enum PropertyTypeEnum {
  APARTMENT = 'APARTMENT',
  HOUSE = 'HOUSE',
  STUDIO = 'STUDIO',
  COMMERCIAL = 'COMMERCIAL',
  LAND = 'LAND',
}

export enum OperationEnum {
  SALE = 'SALE',
  RENT = 'RENT',
}

export class FilterPropertiesDto {
  @IsOptional()
  @IsEnum(PropertyTypeEnum)
  type?: PropertyTypeEnum;

  @IsOptional()
  @IsEnum(OperationEnum)
  operation?: OperationEnum;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  neighborhood?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  minBedrooms?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  minParkingSpots?: number;

  @IsOptional()
  @Transform(({ value }) => value === 'false' ? false : true)
  @IsBoolean()
  active?: boolean = true;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  limit?: number = 50;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  offset?: number = 0;
}
