import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminJwtAuthGuard } from '../../common/guards/admin-jwt-auth.guard';
import { ImportService } from './import.service';

@Controller('import')
@UseGuards(AdminJwtAuthGuard)
export class ImportController {
  constructor(private readonly importService: ImportService) {}

  @Post('orders')
  @UseInterceptors(FileInterceptor('file'))
  importOrders(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('CSV file is required');
    }

    return this.importService.importOrders(file.buffer);
  }
}
