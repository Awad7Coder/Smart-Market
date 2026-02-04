import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import {
  IPaymentProvider,
  PaymentSession,
  WebhookVerificationResult,
  CreateSessionParams,
} from '../interfaces/payment-provider.interface';

@Injectable()
export class StripeProvider implements IPaymentProvider {
  readonly name = 'stripe';
  private readonly logger = new Logger(StripeProvider.name);
  private stripe: Stripe;
  private webhookSecret: string;

  constructor(private readonly configService: ConfigService) {
    const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!stripeKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }

    this.stripe = new Stripe(stripeKey, {
      apiVersion: '2026-01-28.clover',
    });

    this.webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET') || '';
    
    this.logger.log('Stripe provider initialized');
  }

  async createSession(params: CreateSessionParams): Promise<PaymentSession> {
    try {
      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = params.items.map(
        (item) => ({
          price_data: {
            currency: 'usd',
            product_data: {
              name: item.name,
              description: item.description,
              images: item.imageUrl ? [item.imageUrl] : undefined,
            },
            unit_amount: Math.round(item.amount * 100), // Convert to cents
          },
          quantity: item.quantity,
        }),
      );

      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: params.successUrl,
        cancel_url: params.cancelUrl,
        customer_email: params.userEmail,
        client_reference_id: params.orderId,
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // 30 minutes
        metadata: {
          orderId: params.orderId,
          userId: params.userId,
          ...params.metadata,
        },
      });

      this.logger.log(`Stripe session created: ${session.id} for order ${params.orderId}`);

      return {
        url: session.url!,
        sessionId: session.id,
        metadata: {
          stripeSessionId: session.id,
          expiresAt: session.expires_at,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to create Stripe session: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to create Stripe payment session: ${error.message}`);
    }
  }

  async verifyWebhook(
    signature: string,
    rawBody: Buffer,
  ): Promise<WebhookVerificationResult> {
    if (!this.webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET is not configured');
    }

    try {
      // Verify the webhook signature
      const event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.webhookSecret,
      );

      this.logger.log(`Stripe webhook verified: ${event.type}`);

      // Map Stripe events to our standard event types
      let eventType: string;
      let orderId: string = '';

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session;
          eventType = 'payment_success';
          orderId = session.client_reference_id || session.metadata?.orderId || '';
          break;
        }

        case 'checkout.session.expired': {
          const session = event.data.object as Stripe.Checkout.Session;
          eventType = 'payment_expired';
          orderId = session.client_reference_id || session.metadata?.orderId || '';
          break;
        }

        case 'payment_intent.payment_failed': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          eventType = 'payment_failed';
          orderId = paymentIntent.metadata?.orderId || '';
          break;
        }

        case 'charge.refunded': {
          const charge = event.data.object as Stripe.Charge;
          eventType = 'payment_refunded';
          orderId = charge.metadata?.orderId || '';
          break;
        }

        default:
          eventType = event.type;
          orderId = '';
      }

      return {
        isValid: true,
        eventType,
        orderId,
        data: {
          stripeEvent: event,
          rawEventType: event.type,
        },
      };
    } catch (error) {
      this.logger.error(`Stripe webhook verification failed: ${error.message}`);
      return {
        isValid: false,
        eventType: 'verification_failed',
        orderId: '',
        data: { error: error.message },
      };
    }
  }

  async getSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    try {
      return await this.stripe.checkout.sessions.retrieve(sessionId);
    } catch (error) {
      this.logger.error(`Failed to retrieve Stripe session: ${error.message}`);
      throw new BadRequestException(`Failed to retrieve session: ${error.message}`);
    }
  }

  async refund(sessionId: string, amount?: number): Promise<Stripe.Refund> {
    try {
      // Get the session to find the payment intent
      const session = await this.stripe.checkout.sessions.retrieve(sessionId);
      
      if (!session.payment_intent) {
        throw new Error('No payment intent found for this session');
      }

      const refundParams: Stripe.RefundCreateParams = {
        payment_intent: session.payment_intent as string,
      };

      // If amount specified, refund partial amount (in cents)
      if (amount) {
        refundParams.amount = Math.round(amount * 100);
      }

      const refund = await this.stripe.refunds.create(refundParams);

      this.logger.log(`Stripe refund created: ${refund.id} for session ${sessionId}`);

      return refund;
    } catch (error) {
      this.logger.error(`Failed to refund Stripe payment: ${error.message}`);
      throw new BadRequestException(`Failed to refund payment: ${error.message}`);
    }
  }

  async cancelPayment(sessionId: string): Promise<Stripe.Checkout.Session> {
    try {
      const session = await this.stripe.checkout.sessions.expire(sessionId);
      
      this.logger.log(`Stripe session expired: ${sessionId}`);
      
      return session;
    } catch (error) {
      this.logger.error(`Failed to cancel Stripe session: ${error.message}`);
      throw new BadRequestException(`Failed to cancel session: ${error.message}`);
    }
  }

}