import { Injectable, BadRequestException } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { IPaymentProvider } from '../interfaces/payment-provider.interface';
import { StripeProvider } from '../providers/stripe.provider';

export enum PaymentMethod {
  STRIPE = 'stripe',
  PAYPAL = 'paypal',
}

@Injectable()
export class PaymentFactory {
  private readonly providerMap = new Map<PaymentMethod, any>([
    [PaymentMethod.STRIPE, StripeProvider],
  ]);

  constructor(private readonly moduleRef: ModuleRef) {}

  getProvider(paymentMethod: string): IPaymentProvider {
    const normalizedMethod = paymentMethod.toLowerCase();
    if (!this.isValidPaymentMethod(normalizedMethod)) {
      throw new BadRequestException(
        `Unsupported payment method: ${paymentMethod}. Supported methods: ${this.getSupportedMethods().join(', ')}`,
      );
    }

    const method = normalizedMethod as PaymentMethod;
    const ProviderClass = this.providerMap.get(method);

    if (!ProviderClass) {
      throw new BadRequestException(`No provider found for payment method: ${paymentMethod}`);
    }

    try {
      const provider = this.moduleRef.get(ProviderClass, { strict: false });
      return provider;
    } catch (error) {
      throw new BadRequestException(
        `Failed to initialize ${paymentMethod} provider. Ensure it's registered in the module.`,
      );
    }
  }


  isValidPaymentMethod(paymentMethod: string): boolean {
    return Object.values(PaymentMethod).includes(paymentMethod as PaymentMethod);
  }


  getSupportedMethods(): string[] {
    return Object.values(PaymentMethod);
  }


  getAllProviders(): IPaymentProvider[] {
    const providers: IPaymentProvider[] = [];

    for (const [method, ProviderClass] of this.providerMap.entries()) {
      try {
        const provider = this.moduleRef.get(ProviderClass, { strict: false });
        providers.push(provider);
      } catch (error) {
        console.warn(`Provider ${method} is not available:`, error.message);
      }
    }

    return providers;
  }
}