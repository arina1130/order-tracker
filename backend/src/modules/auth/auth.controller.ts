import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { ClientLoginDto } from './dto/client-login.dto';
import { ClientRegisterDto } from './dto/client-register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dto: AdminLoginDto) {
    return this.authService.login(dto);
  }

  @Post('client/register')
  registerClient(@Body() dto: ClientRegisterDto) {
    return this.authService.clientRegister(dto);
  }

  @Post('client/login')
  loginClient(@Body() dto: ClientLoginDto) {
    return this.authService.clientLogin(dto);
  }
}
