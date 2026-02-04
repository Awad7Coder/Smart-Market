import { forwardRef, Module } from '@nestjs/common';
import { NotificationsGateway } from './notification.gatway';
import { NotificationsService } from './notification.service';
import { JwtModule } from '@nestjs/jwt';
import authConfig from 'src/config/auth.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from 'src/database/entities/notification.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [JwtModule.registerAsync(authConfig.asProvider()),
  TypeOrmModule.forFeature([Notification]),
  forwardRef(() => AuthModule),
  ],
  providers: [NotificationsService, NotificationsGateway],
  exports: [NotificationsService],
})
export class NotificationModule { }