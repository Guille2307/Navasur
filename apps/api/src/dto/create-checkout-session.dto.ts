import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEmail, IsInt, IsOptional, IsString, Length, Matches, Max, Min, ValidateNested } from 'class-validator';

export class CheckoutItemDto {
  @IsString() @Length(1, 64) @Matches(/^[a-z0-9-]+$/)
  productSlug!: string;

  @IsString() @Length(1, 64) @Matches(/^[a-z0-9-]+$/)
  optionId!: string;

  @Type(() => Number) @IsInt() @Min(1) @Max(20)
  quantity!: number;
}

export class CreateCheckoutSessionDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(20) @ValidateNested({ each: true }) @Type(() => CheckoutItemDto)
  items!: CheckoutItemDto[];

  @IsOptional() @IsEmail() @Length(3, 254)
  customerEmail?: string;
}
