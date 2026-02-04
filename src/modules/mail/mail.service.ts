import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  async sendOrderConfirmation(email: string, order: any) {
    await this.mailerService.sendMail({
      to: email,
      subject: 'Order Confirmed - SmartApp',
      template: './confirmation', 
      context: {
        name: order.user.name,
        orderId: order.id,
        total: order.totalAmount,
        method: order.paymentMethod
      },
    });
  }
}