import { Controller, Get, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { AdminJwtAuthGuard } from '../../common/guards/admin-jwt-auth.guard';

@Controller('users')
@UseGuards(AdminJwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  me() {
    return this.usersService.getAdminProfile();
  }
}
