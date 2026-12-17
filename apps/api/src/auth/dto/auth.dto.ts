import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, Matches } from 'class-validator';

const normalizeEmail = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value);
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value);

export class LoginDto {
  @Transform(normalizeEmail) @IsEmail({}, { message: 'Introduce un email válido.' }) @Length(3, 254)
  email!: string;

  @IsString() @Length(1, 128)
  password!: string;
}

export class RegisterDto {
  @Transform(trim) @IsString() @Length(1, 80, { message: 'Introduce tu nombre (máximo 80 caracteres).' })
  @Matches(/^[^<>{}]+$/u, { message: 'El nombre contiene caracteres no permitidos.' })
  name!: string;

  @Transform(normalizeEmail) @IsEmail({}, { message: 'Introduce un email válido.' }) @Length(3, 254)
  email!: string;

  @IsString() @Length(10, 128, { message: 'La contraseña debe tener entre 10 y 128 caracteres.' })
  password!: string;
}
