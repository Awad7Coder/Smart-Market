import { Injectable } from '@nestjs/common';
import { Order } from 'src/database/entities/order.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class OrderRepository {
    private repo: Repository<Order>;

    constructor(private dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(Order);
    }

    async save(order: Order): Promise<Order> {
        return this.repo.save(order);
    }

    async findUserOrders(userId: string): Promise<Order[]> {
        return this.repo.find({
            where: {
                user: { id: userId }
            },
            relations: ['orderItems', 'user'],
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(orderId: string): Promise<Order | null> {
        return this.repo.findOne({
            where: { id: orderId },
            relations: ['orderItems', 'user'],
        });
    }
}