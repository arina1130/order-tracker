import { OrderStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import { normalizeRuPhone } from '../../../common/utils/phone.util';

export class CreateOrderDto {
  @Transform(({ value }) => normalizeRuPhone(value) ?? value)
  @IsString({ message: 'Номер телефона должен быть строкой' })
  @IsNotEmpty({ message: 'Введите номер телефона' })
  @Matches(/^\+7\d{10}$/, {
    message: 'Введите номер в формате 10-11 цифр (Россия)',
  })
  clientPhone!: string;

  @IsOptional()
  @IsString()
  clientName?: string;

  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @IsString()
  description!: string;

  @IsString()
  toolName!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @IsOptional()
  @IsDateString()
  readyDate?: string;
}
