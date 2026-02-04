import { Controller, Post, Body, Get, Param, Request, UseGuards } from '@nestjs/common';
import { VendorService } from './vendor.service';
import { CreateVendorDto } from './dto/vendor.dto';
import { Roles } from 'src/common/decorators/role.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserRole } from 'src/database/entities/user.entity';
import { RolesGuard } from 'src/common/guards/role.guard';


@UseGuards(RolesGuard) 
@Controller('vendors')
export class VendorController {
  constructor(private readonly vendorService: VendorService) { }

  @Roles(UserRole.USER)
  @Post('register')
  register(
    @Body() dto: CreateVendorDto,
    @CurrentUser() user: any, 
  ) {
    const id = user.sub || user.id;
    return this.vendorService.createShop(id, dto);
  }

  @Roles(UserRole.VENDOR)
  @Get('shop/:slug')
  getShop(@Param('slug') slug: string) {
    return this.vendorService.getShopProfile(slug);
  }
}
