import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

@InputType()
export class LoginInput {
  @Field()
  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @Field()
  @IsNotEmpty({ message: 'Contraseña requerida' })
  @MinLength(6, { message: 'Mínimo 6 caracteres' })
  password: string;
}
