import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  getAdminProfile() {
    return { message: 'Authenticated admin session' };
  }
}
