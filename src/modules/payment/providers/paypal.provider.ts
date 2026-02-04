// import { Injectable, Logger, BadRequestException } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import * as paypal from '@paypal/checkout-server-sdk';
// import {
//   IPaymentProvider,
//   PaymentSession,
//   WebhookVerificationResult,
//   CreateSessionParams,
// } from '../interfaces/payment-provider.interface';

// /**
//  * PayPal Payment Provider Implementation
//  * 
//  * Location: src/payment/providers/paypal.provider.ts
//  * 
//  * Handles all PayPal-specific payment operations
//  * 
//  * Installation required:
//  * npm install @paypal/checkout-server-sdk
//  */
// @Injectable()
// export class PayPalProvider implements IPaymentProvider {
//   readonly name = 'paypal';
//   private readonly logger = new Logger(PayPalProvider.name);
//   private client: paypal.core.PayPalHttpClient;
//   private webhookId: string;

//   constructor(private readonly configService: ConfigService) {
//     this.initializePayPal();
//     this.logger.log('PayPal provider initialized');
//   }

//   private initializePayPal() {
//     const clientId = this.configService.get<string>('PAYPAL_CLIENT_ID');
//     const clientSecret = this.configService.get<string>('PAYPAL_CLIENT_SECRET');
//     const mode = this.configService.get<string>('PAYPAL_MODE') || 'sandbox';

//     if (!clientId || !clientSecret) {
//       throw new Error('PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET must be configured');
//     }

//     // Create PayPal environment (sandbox or live)
//     const environment =
//       mode === 'live'
//         ? new paypal.core.LiveEnvironment(clientId, clientSecret)
//         : new paypal.core.SandboxEnvironment(clientId, clientSecret);

//     this.client = new paypal.core.PayPalHttpClient(environment);
//     this.webhookId = this.configService.get<string>('PAYPAL_WEBHOOK_ID') || '';
//   }

//   /**
//    * Create a PayPal Order
//    */
//   async createSession(params: CreateSessionParams): Promise<PaymentSession> {
//     try {
//       // Build purchase units (PayPal's equivalent of line items)
//       const purchaseUnits = [
//         {
//           reference_id: params.orderId,
//           description: `Order ${params.orderId}`,
//           custom_id: params.orderId,
//           soft_descriptor: 'Your Store',
//           amount: {
//             currency_code: 'USD',
//             value: this.calculateTotal(params.items).toFixed(2),
//             breakdown: {
//               item_total: {
//                 currency_code: 'USD',
//                 value: this.calculateTotal(params.items).toFixed(2),
//               },
//             },
//           },
//           items: params.items.map((item) => ({
//             name: item.name,
//             description: item.description || '',
//             unit_amount: {
//               currency_code: 'USD',
//               value: item.amount.toFixed(2),
//             },
//             quantity: item.quantity.toString(),
//             category: 'PHYSICAL_GOODS' as const,
//           })),
//         },
//       ];

//       // Create the order request
//       const request = new paypal.orders.OrdersCreateRequest();
//       request.prefer('return=representation');
//       request.requestBody({
//         intent: 'CAPTURE',
//         purchase_units: purchaseUnits,
//         application_context: {
//           brand_name: 'Your Store',
//           landing_page: 'BILLING',
//           user_action: 'PAY_NOW',
//           return_url: params.successUrl,
//           cancel_url: params.cancelUrl,
//         },
//         payer: {
//           email_address: params.userEmail,
//         },
//       });

//       // Execute the request
//       const response = await this.client.execute(request);
//       const order = response.result;

//       // Find the approval URL from the order links
//       const approvalUrl = order.links?.find((link) => link.rel === 'approve')?.href;

//       if (!approvalUrl) {
//         throw new Error('No approval URL returned from PayPal');
//       }

//       this.logger.log(`PayPal order created: ${order.id} for order ${params.orderId}`);

//       return {
//         url: approvalUrl,
//         sessionId: order.id,
//         metadata: {
//           paypalOrderId: order.id,
//           status: order.status,
//         },
//       };
//     } catch (error) {
//       this.logger.error(`Failed to create PayPal order: ${error.message}`, error.stack);
//       throw new BadRequestException(`Failed to create PayPal payment: ${error.message}`);
//     }
//   }

//   /**
//    * Verify PayPal webhook signature
//    * 
//    * Note: PayPal webhook verification is more complex than Stripe.
//    * This is a simplified version. In production, you should use PayPal's
//    * webhook verification API endpoint.
//    */
//   async verifyWebhook(
//     signature: string,
//     rawBody: Buffer,
//     headers?: Record<string, string>,
//   ): Promise<WebhookVerificationResult> {
//     try {
//       // Parse the webhook body
//       const event = JSON.parse(rawBody.toString());

//       // In production, verify the webhook using PayPal's API:
//       // https://developer.paypal.com/docs/api/webhooks/v1/#verify-webhook-signature
//       // For now, we'll do basic validation
      
//       if (!event.event_type || !event.resource) {
//         throw new Error('Invalid PayPal webhook payload');
//       }

//       // Extract order ID based on event type
//       let orderId = '';
//       let eventType = '';

//       switch (event.event_type) {
//         case 'CHECKOUT.ORDER.APPROVED':
//           eventType = 'payment_approved';
//           orderId = event.resource.purchase_units?.[0]?.custom_id || '';
//           break;

//         case 'PAYMENT.CAPTURE.COMPLETED':
//           eventType = 'payment_success';
//           orderId = event.resource.custom_id || '';
//           break;

//         case 'PAYMENT.CAPTURE.DENIED':
//         case 'PAYMENT.CAPTURE.DECLINED':
//           eventType = 'payment_failed';
//           orderId = event.resource.custom_id || '';
//           break;

//         case 'PAYMENT.CAPTURE.REFUNDED':
//           eventType = 'payment_refunded';
//           orderId = event.resource.custom_id || '';
//           break;

//         default:
//           eventType = event.event_type;
//           orderId = event.resource.custom_id || '';
//       }

//       this.logger.log(`PayPal webhook verified: ${event.event_type}`);

//       return {
//         isValid: true,
//         eventType,
//         orderId,
//         data: {
//           paypalEvent: event,
//           rawEventType: event.event_type,
//           resourceType: event.resource_type,
//         },
//       };
//     } catch (error) {
//       this.logger.error(`PayPal webhook verification failed: ${error.message}`);
//       return {
//         isValid: false,
//         eventType: 'verification_failed',
//         orderId: '',
//         data: { error: error.message },
//       };
//     }
//   }

//   /**
//    * Get PayPal order details
//    */
//   async getSession(orderId: string): Promise<any> {
//     try {
//       const request = new paypal.orders.OrdersGetRequest(orderId);
//       const response = await this.client.execute(request);
//       return response.result;
//     } catch (error) {
//       this.logger.error(`Failed to retrieve PayPal order: ${error.message}`);
//       throw new BadRequestException(`Failed to retrieve order: ${error.message}`);
//     }
//   }

//   /**
//    * Refund a PayPal payment
//    */
//   async refund(captureId: string, amount?: number): Promise<any> {
//     try {
//       const request = new paypal.payments.CapturesRefundRequest(captureId);
      
//       if (amount) {
//         request.requestBody({
//           amount: {
//             currency_code: 'USD',
//             value: amount.toFixed(2),
//           },
//         });
//       }

//       const response = await this.client.execute(request);
      
//       this.logger.log(`PayPal refund created: ${response.result.id} for capture ${captureId}`);
      
//       return response.result;
//     } catch (error) {
//       this.logger.error(`Failed to refund PayPal payment: ${error.message}`);
//       throw new BadRequestException(`Failed to refund payment: ${error.message}`);
//     }
//   }

//   /**
//    * Calculate total from line items
//    */
//   private calculateTotal(items: CreateSessionParams['items']): number {
//     return items.reduce((total, item) => total + item.amount * item.quantity, 0);
//   }
// }