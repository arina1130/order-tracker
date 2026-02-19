import { Type } from 'class-transformer';
import { IsInt, IsString, Min } from 'class-validator';

export class AddUsedPartDto {
  @IsString()
  partId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}
