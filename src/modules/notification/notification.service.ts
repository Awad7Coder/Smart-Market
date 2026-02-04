import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationsGateway } from './notification.gatway';
import { Notification } from 'src/database/entities/notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly repo: Repository<Notification>,
    
    @Inject(forwardRef(() => NotificationsGateway))
    private readonly gateway: NotificationsGateway
  ) { }

  async createNotification(userId: string, content: string) {
    const newNotification = this.repo.create({ userId, content });
    const savedNotification = await this.repo.save(newNotification);
    this.gateway.sendNotificationToUser(userId, savedNotification);
    return savedNotification;
  }

  async getUnreadForUser(userId: string) {
    return await this.repo.find({ 
      where: { userId, isRead: false },
      order: { createdAt: 'DESC' } 
    });
  }
}