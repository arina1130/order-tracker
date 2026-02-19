import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { ClientLoginDto } from './dto/client-login.dto';
import { ClientRegisterDto } from './dto/client-register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: AdminLoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, username: user.username, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ADMIN_SECRET'),
      expiresIn: this.configService.getOrThrow<string>('JWT_EXPIRES_IN'),
    });

    return { accessToken, user: { id: user.id, username: user.username, role: user.role } };
  }

  async clientRegister(dto: ClientRegisterDto) {
    const existing = await this.prisma.client.findUnique({ where: { phone: dto.phone } });
    const passwordHash = await bcrypt.hash(dto.password, 10);

    if (existing?.passwordHash) {
      throw new BadRequestException('Client already registered');
    }

    const client = existing
      ? await this.prisma.client.update({
          where: { phone: dto.phone },
          data: {
            name: dto.name ?? existing.name,
            passwordHash,
          },
        })
      : await this.prisma.client.create({
          data: {
            phone: dto.phone,
            name: dto.name,
            passwordHash,
          },
        });

    const accessToken = await this.jwtService.signAsync(
      { clientId: client.id, phone: client.phone },
      {
        secret: this.configService.getOrThrow<string>('JWT_CLIENT_SECRET'),
        expiresIn: this.configService.getOrThrow<string>('JWT_EXPIRES_IN'),
      },
    );

    return { accessToken, client };
  }

  async clientLogin(dto: ClientLoginDto) {
    const client = await this.prisma.client.findUnique({ where: { phone: dto.phone } });
    if (!client?.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, client.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = await this.jwtService.signAsync(
      { clientId: client.id, phone: client.phone },
      {
        secret: this.configService.getOrThrow<string>('JWT_CLIENT_SECRET'),
        expiresIn: this.configService.getOrThrow<string>('JWT_EXPIRES_IN'),
      },
    );

    return { accessToken, client };
  }
}
