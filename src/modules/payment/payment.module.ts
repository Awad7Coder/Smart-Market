import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StripeProvider } from './providers/stripe.provider';
import { PaymentFactory } from './factories/payment.factory';

@Module({
  imports: [ConfigModule],
  providers: [
    StripeProvider,
    PaymentFactory,
  ],
  exports: [
    PaymentFactory,
    StripeProvider,
  ],
})
export class PaymentModule {}