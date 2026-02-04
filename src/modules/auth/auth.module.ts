import { JwtModule } from '@nestjs/jwt';
import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from '../../security/jwt.strategy';
import { HashingProvider } from 'src/common/utils/hashing.provider';
import { BcryptProvider } from 'src/common/utils/bcrypt.provider';
import { UserModule } from '../users/user.module';
import { ConfigModule } from '@nestjs/config';
import authConfig from 'src/config/auth.config';
import { UserRepository } from '../users/user.repository';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    ConfigModule.forFeature(authConfig),
    JwtModule.registerAsync(authConfig.asProvider()),
    forwardRef(() => UserModule), 
    forwardRef(() => NotificationModule),
  ],
  controllers: [AuthController],
  providers: [
    AuthService, 
    JwtStrategy, 
    { provide: HashingProvider, useClass: BcryptProvider }
  ],
  exports: [JwtModule, AuthService]
})
export class AuthModule {}