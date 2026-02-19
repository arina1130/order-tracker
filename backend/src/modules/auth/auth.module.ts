import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AdminJwtStrategy } from './admin-jwt.strategy';
import { ClientJwtStrategy } from './client-jwt.strategy';

@Module({
  imports: [PassportModule, JwtModule.register({})],
  providers: [AuthService, AdminJwtStrategy, ClientJwtStrategy],
  controllers: [AuthController],
  exports: [JwtModule],
})
export class AuthModule {}
