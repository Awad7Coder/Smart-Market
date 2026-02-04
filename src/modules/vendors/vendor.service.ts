import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { VendorRepository } from './vendor.repository';
import { CreateVendorDto } from './dto/vendor.dto';
import { User, UserRole } from 'src/database/entities/user.entity';
import { AuthService } from '../auth/auth.service';
import { Vendor } from 'src/database/entities/vendor.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class VendorService {
  constructor(
    private readonly vendorRepo: VendorRepository,
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
    private readonly dataSource: DataSource
  ) { }

  async createShop(userId: string, dto: CreateVendorDto) {
    const existing = await this.vendorRepo.findByUserId(userId);
    if (existing) throw new BadRequestException('You already have a shop!');
    return await this.dataSource.transaction("SERIALIZABLE", async (manager) => {
      await manager.update(User, userId, { role: UserRole.VENDOR });

      const vendorInstance = manager.create(Vendor, {
        ...dto,
        userId: userId,
      });
      const savedVendor = await manager.save(vendorInstance);
      const updatedUser = await manager.findOne(User, { where: { id: userId } });
      if (!updatedUser) throw new NotFoundException('User not found after update');
      const { accessToken } = await this.authService.generateToken(updatedUser);
      return {
        vendor: savedVendor,
        accessToken,
      };
    });
  }

  async getShopProfile(slug: string) {
    const shop = await this.vendorRepo.findBySlug(slug);
    if (!shop) throw new NotFoundException('Shop not found');
    return shop;
  }

  async getVendorByUserId(userId: string): Promise<Vendor> {
    const vendor = await this.vendorRepo.findByUserId(userId);
    if (!vendor) {
      throw new NotFoundException(`No vendor profile found for user ID: ${userId}`);
    }
    return vendor;
  }
}