import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Length, Matches } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value);
const SAFE_TEXT = /^[^<>{}]*$/u;

export class UpdateProfileDto {
  @Transform(trim) @IsString() @Length(1, 80, { message: 'Introduce tu nombre (máximo 80 caracteres).' })
  @Matches(SAFE_TEXT, { message: 'El nombre contiene caracteres no permitidos.' })
  name!: string;

  @IsOptional() @Transform(trim) @IsString()
  @Matches(/^$|^\+?[0-9 ()-]{6,20}$/u, { message: 'Introduce un teléfono válido.' })
  phone?: string;
}

export const ADDRESS_KINDS = ['billing', 'shipping'] as const;
export type AddressKind = (typeof ADDRESS_KINDS)[number];

export class AddressKindParam {
  @IsIn(ADDRESS_KINDS)
  kind!: AddressKind;
}

export class AddressDto {
  @Transform(trim) @IsString() @Length(1, 120, { message: 'Introduce el nombre completo.' }) @Matches(SAFE_TEXT)
  fullName!: string;

  @IsOptional() @Transform(trim) @IsString() @Length(0, 20) @Matches(/^[A-Za-z0-9 -]*$/u, { message: 'NIF/CIF no válido.' })
  taxId?: string;

  @Transform(trim) @IsString() @Length(1, 160, { message: 'Introduce la dirección.' }) @Matches(SAFE_TEXT)
  line1!: string;

  @IsOptional() @Transform(trim) @IsString() @Length(0, 160) @Matches(SAFE_TEXT)
  line2?: string;

  @Transform(trim) @IsString() @Matches(/^\d{5}$/u, { message: 'El código postal debe tener 5 dígitos.' })
  postalCode!: string;

  @Transform(trim) @IsString() @Length(1, 80, { message: 'Introduce la localidad.' }) @Matches(SAFE_TEXT)
  city!: string;

  @Transform(trim) @IsString() @Length(1, 80, { message: 'Introduce la provincia.' }) @Matches(SAFE_TEXT)
  province!: string;

  /** Solo España por ahora; el modelo admite otros países más adelante. */
  @IsOptional() @IsIn(['ES'])
  country?: 'ES';

  @IsOptional() @Transform(trim) @IsString()
  @Matches(/^$|^\+?[0-9 ()-]{6,20}$/u, { message: 'Introduce un teléfono válido.' })
  phone?: string;
}

export class RecipeSlugParam {
  @IsString() @Matches(/^[a-z0-9-]{1,80}$/u)
  slug!: string;
}
