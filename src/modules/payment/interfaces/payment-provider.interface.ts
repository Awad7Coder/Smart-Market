export interface PaymentSession {
    url: string;
    sessionId: string;
    metadata?: Record<string, any>;
}

export interface WebhookVerificationResult {
  isValid: boolean;
  eventType: string;
  orderId: string;
  data?: Record<string, any>;
}

export interface LineItem {
  name: string;
  description?: string;
  amount: number; 
  quantity: number;
  imageUrl?: string;
}

export interface CreateSessionParams {
  orderId: string;
  userId: string;
  userEmail: string;
  items: LineItem[];
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, any>;
}

export interface IPaymentProvider {
  readonly name: string;
  createSession(params: CreateSessionParams): Promise<PaymentSession>;

  verifyWebhook(
    signature: string,
    rawBody: Buffer,
    headers?: Record<string, string>,
  ): Promise<WebhookVerificationResult>;

  getSession?(sessionId: string): Promise<any>;

  refund?(sessionId: string, amount?: number): Promise<any>;

  cancelPayment?(sessionId: string): Promise<any>;
}