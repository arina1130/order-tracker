import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { normalizeRuPhone } from '../../../common/utils/phone.util';

export class ClientRegisterDto {
  @Transform(({ value }) => normalizeRuPhone(value) ?? value)
  @IsString({ message: 'Номер телефона должен быть строкой' })
  @IsNotEmpty({ message: 'Введите номер телефона' })
  @Matches(/^\+7\d{10}$/, {
    message: 'Введите номер в формате 10-11 цифр (Россия)',
  })
  phone!: string;

  @IsString({ message: 'Пароль должен быть строкой' })
  @IsNotEmpty({ message: 'Введите пароль' })
  @MinLength(6, { message: 'Пароль должен быть минимум 6 символов' })
  password!: string;

  @IsOptional()
  @IsString({ message: 'Имя должно быть строкой' })
  name?: string;
}
