import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { forwardRef, Inject } from '@nestjs/common';
import { NotificationsService } from './notification.service';

@WebSocketGateway(3001, { 
  namespace: 'notifications',
  cors: {
    origin: '*', 
    credentials: true,
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() 
  server: Server; 

  constructor(
    private jwtService: JwtService,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService
  ) { }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      if (!token) return client.disconnect();

      const payload = await this.jwtService.verifyAsync(token);
      const userId = payload.sub; 

      client.join(`user_${userId}`);
      console.log(`User ${userId} synced.`);

      const missedNotifications = await this.notificationsService.getUnreadForUser(userId);

      if (missedNotifications.length > 0) {
        client.emit('notifications_sync', missedNotifications);
      }

    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log('Client disconnected');
  }

  sendNotificationToUser(userId: string, data: any) {
    this.server.to(`user_${userId}`).emit('notification', data);
  }
}