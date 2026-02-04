import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorService } from './vendor.service';
import { VendorController } from './vendor.controller';
import { VendorRepository } from './vendor.repository';
import { Vendor } from 'src/database/entities/vendor.entity';
import { User } from 'src/database/entities/user.entity';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../users/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Vendor, User]), 
    UserModule, 
    AuthModule 
  ],
  controllers: [VendorController],
  providers: [
    VendorService, 
    VendorRepository
  ],
  exports: [VendorService, VendorRepository],
})
export class VendorModule {}