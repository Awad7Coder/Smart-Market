import {
  Controller,
  Post,
  Headers,
  Req,
  BadRequestException,
  Logger,
  Param,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { Request } from 'express';
import { OrderService } from './order.service';
import { PaymentFactory } from '../payment/factories/payment.factory';
import { ApiBody, ApiHeader, ApiOkResponse, ApiOperation, ApiParam } from '@nestjs/swagger';

@Controller('webhooks')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private readonly orderService: OrderService,
    private readonly paymentFactory: PaymentFactory,
  ) { }

  @Post('stripe')
  @ApiOperation({ summary: 'Handle Stripe Webhooks', description: 'Verified via stripe-signature header' })
  @ApiHeader({ name: 'stripe-signature', description: 'Stripe webhook signature for verification', required: true })
  @ApiBody({ description: 'Raw Stripe Event JSON', type: Object })
  async handleStripeWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() request: RawBodyRequest<Request>,
  ) {
    return this.handleWebhook('stripe', signature, request);
  }

  @Post('paypal')
  @ApiOperation({ summary: 'Handle PayPal Webhooks' })
  @ApiHeader({ name: 'paypal-transmission-sig', required: true })
  @ApiHeader({ name: 'paypal-transmission-id', required: true })
  @ApiHeader({ name: 'paypal-transmission-time', required: true })
  @ApiHeader({ name: 'paypal-cert-url', required: true })
  @ApiHeader({ name: 'paypal-auth-algo', required: true })
  @ApiBody({ description: 'Raw PayPal Event JSON', type: Object })
  async handlePayPalWebhook(
    @Headers('paypal-transmission-sig') signature: string,
    @Req() request: RawBodyRequest<Request>,
  ) {
    const headers = {
      transmissionId: request.headers['paypal-transmission-id'] as string,
      transmissionTime: request.headers['paypal-transmission-time'] as string,
      certUrl: request.headers['paypal-cert-url'] as string,
      authAlgo: request.headers['paypal-auth-algo'] as string,
      transmissionSig: signature,
    };

    return this.handleWebhook('paypal', signature, request, headers);
  }


  @Post(':provider')
  @ApiOperation({ summary: 'Generic Webhook Handler' })
  @ApiParam({ name: 'provider', example: 'square', description: 'The name of the payment provider' })
  @ApiOkResponse({ description: 'Webhook processed successfully' })
  async handleGenericWebhook(
    @Param('provider') provider: string,
    @Headers() headers: Record<string, string>,
    @Req() request: RawBodyRequest<Request>,
  ) {
    // Extract signature from headers based on provider
    const signature = this.extractSignature(provider, headers);
    return this.handleWebhook(provider, signature, request, headers);
  }

  private async handleWebhook(
    providerName: string,
    signature: string,
    request: RawBodyRequest<Request>,
    additionalHeaders?: Record<string, string>,
  ) {
    this.logger.log(`Received webhook from ${providerName}`);

    if (!signature) {
      throw new BadRequestException(`Missing signature header for ${providerName}`);
    }

    if (!request.rawBody) {
      throw new BadRequestException('Missing raw body');
    }

    try {
      const paymentProvider = this.paymentFactory.getProvider(providerName);

      const verificationResult = await paymentProvider.verifyWebhook(
        signature,
        request.rawBody,
        additionalHeaders,
      );

      if (!verificationResult.isValid) {
        this.logger.error(
          `Invalid webhook signature from ${providerName}`,
          verificationResult.data,
        );
        throw new BadRequestException(`Invalid webhook signature for ${providerName}`);
      }

      this.logger.log(
        `Webhook verified successfully. Event: ${verificationResult.eventType}, Order: ${verificationResult.orderId}`,
      );

      await this.processWebhookEvent(verificationResult.eventType, verificationResult.orderId);

      return {
        received: true,
        provider: providerName,
        eventType: verificationResult.eventType,
        orderId: verificationResult.orderId,
      };
    } catch (error) {
      this.logger.error(`Webhook processing failed for ${providerName}:`, error.stack);
      throw error;
    }
  }


  private async processWebhookEvent(eventType: string, orderId: string) {
    if (!orderId) {
      this.logger.warn(`No order ID found for event type: ${eventType}`);
      return;
    }

    switch (eventType) {
      case 'payment_success':
      case 'payment_approved': 
        await this.orderService.handlePaymentSuccess(orderId);
        break;

      case 'payment_failed':
      case 'payment_expired':
        await this.orderService.handlePaymentCancelled(orderId);
        break;

      case 'payment_refunded':
        this.logger.log(`Refund processed for order ${orderId}`);
        break;

      default:
        this.logger.log(`Unhandled event type: ${eventType} for order ${orderId}`);
    }
  }

  private extractSignature(provider: string, headers: Record<string, string>): string {
    const headerMap: Record<string, string> = {
      stripe: 'stripe-signature',
      paypal: 'paypal-transmission-sig',
    };

    const headerName = headerMap[provider.toLowerCase()];
    if (!headerName) {
      throw new BadRequestException(
        `Unknown provider: ${provider}. Unable to determine signature header.`,
      );
    }

    return headers[headerName] || headers[headerName.toLowerCase()] || '';
  }
}