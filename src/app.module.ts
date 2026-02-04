import { Global, Logger, Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import appConfig from './config/app.config';
import dbConfig from './config/db.config';
import validationEnv from './config/env.validation'
import authConfig from './config/auth.config';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/users/user.module';
import { CategoryModule } from './modules/categories/category.module';
import { ProductsModule } from './modules/products/product.module';
import { CartModule } from './modules/cart/cart.module';
import { OrderModule } from './modules/orders/order.module';
import { NotificationModule } from './modules/notification/notification.module';
import { VendorModule } from './modules/vendors/vendor.module';
import { PaymentModule } from './modules/payment/payment.module';
import { RolesGuard } from './common/guards/role.guard';
import { CACHE_MANAGER, CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { FilesModule } from './modules/files/file.module';


const ENV = process.env.NODE_ENV
@Global()
@Module({
  imports: [
    AuthModule,
    UserModule,
    CategoryModule,
    ProductsModule,
    CartModule,
    NotificationModule,
    OrderModule,
    VendorModule,
    FilesModule,
    PaymentModule,
    
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: !ENV ? ".env" : `.env.${ENV.trim()}`,
      load: [appConfig, dbConfig, authConfig],
      validationSchema: validationEnv
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host'),
        port: +configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.name'),
        synchronize: configService.get('database.synchronize'),
        autoLoadEntities: configService.get('database.autoLoadEntities')
      })
    }),
  ],

  providers: [
    {
      provide: CACHE_MANAGER,
      useFactory: async () => {
        const store = await redisStore({
          socket: {
            host: process.env.REDIS_HOST || '127.0.0.1',
            port: parseInt(process.env.REDIS_PORT || '6380'),
          },
          ttl: 600000,
        });
        return store;
      },
    },

    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true,
          transformOptions: {
            enableImplicitConversion: true,
          },
        }),
    },
  ],
  exports: [CACHE_MANAGER]
})
export class AppModule {
  private readonly logger = new Logger('AppModule');
}

/**Pattern,Mental Model,Best Used For
forRoot(),"""The Global Setup""",Initializing the module for the entire app. It's where you define global things like the .env path or the database connection.
forFeature(),"""The Local Detail""",Used in a specific module (like AuthModule) to load only the config/entities it needs. It avoids loading the whole world into every file.
forRootAsync(),"""The Waiting Game""","Used when your configuration depends on another service. For example, if you need to fetch a secret from a Database before starting the Mailer." */