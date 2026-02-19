import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface JwtUser {
  sub?: string;
  username?: string;
  role?: string;
  clientId?: string;
  phone?: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtUser => {
    const req = ctx.switchToHttp().getRequest<{ user: JwtUser }>();
    return req.user;
  },
);
