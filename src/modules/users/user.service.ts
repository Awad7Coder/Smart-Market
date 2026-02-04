import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { User } from '../../database/entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
    constructor(
        private readonly userRepo: UserRepository,
    ) { }

    async createUser(data: CreateUserDto) {
        return this.userRepo.createUser(data);
    }

    async getByEmail(email: string) {
        const user = await this.userRepo.findByEmail(email);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }

    async getById(id: string) {
        const user = await this.userRepo.findById(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }

    async updateById(id: string, data: Partial<User>) {
        const result = await this.userRepo.updateUser(id, data);

        /**affected: 1	A row was found and updated.	Continues to getById(id). 
         * affected: 0	No row matched the id.	Throws NotFoundException.
         * only work with Update/Delete (Action Commands) */

        if (result.affected === 0) {
            throw new NotFoundException('User not found');
        }

        return this.getById(id);
    }

    async deleteById(id: string) {
        const result = await this.userRepo.deleteOne(id);

        if (result.affected === 0) {
            throw new NotFoundException('User not found');
        }

        return { message: 'User deleted successfully' };
    }

    async deleteAll() {
        await this.userRepo.deleteAll();
        return { message: 'All users deleted and IDs reset' };
    }
}
