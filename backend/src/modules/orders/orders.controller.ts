import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ChangeOrderStatusDto } from './dto/change-order-status.dto';
import { AddUsedPartDto } from './dto/add-used-part.dto';
import { AdminJwtAuthGuard } from '../../common/guards/admin-jwt-auth.guard';
import { ClientJwtAuthGuard } from '../../common/guards/client-jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(AdminJwtAuthGuard)
  create(@Body() dto: CreateOrderDto, @CurrentUser() user: JwtUser) {
    return this.ordersService.create(dto, user.username ?? 'admin');
  }

  @Get()
  @UseGuards(AdminJwtAuthGuard)
  findAll() {
    return this.ordersService.findAll();
  }

  @Get('clients')
  @UseGuards(AdminJwtAuthGuard)
  findClients() {
    return this.ordersService.findClients();
  }

  @Get('client/my')
  @UseGuards(ClientJwtAuthGuard)
  getClientOrders(@CurrentUser() user: JwtUser) {
    return this.ordersService.getClientOrders(user.clientId ?? '');
  }

  @Get(':id')
  @UseGuards(AdminJwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AdminJwtAuthGuard)
  update(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
    return this.ordersService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminJwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.ordersService.remove(id);
  }

  @Post(':id/status')
  @UseGuards(AdminJwtAuthGuard)
  changeStatus(
    @Param('id') id: string,
    @Body() dto: ChangeOrderStatusDto,
    @CurrentUser() user: JwtUser,
  ) {
    return this.ordersService.changeStatus(id, dto, user.username ?? 'admin');
  }

  @Post(':id/parts')
  @UseGuards(AdminJwtAuthGuard)
  addPart(@Param('id') id: string, @Body() dto: AddUsedPartDto) {
    return this.ordersService.addUsedPart(id, dto);
  }
}
