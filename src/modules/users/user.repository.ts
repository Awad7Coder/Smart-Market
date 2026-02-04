import { Repository } from 'typeorm';
import { User, UserRole } from '../../database/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) { }

  /**Scenario,Use User (Full),Use Partial<User>
      Creating a new user, (Need all required fields), (Missing required fields)
      Updating a profile, (Overkill/Risky), (Only send changes)
      Returning data to UI,(Full object), (UI might break if fields missing)
      Search filters, (Search by any field) */

  createUser(data: CreateUserDto) {
    return this.repo.save(data);
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  updateUser(id: string, data: Partial<User>) {
    return this.repo.update({ id }, data);
  }

  deleteOne(id: string) {
    return this.repo.delete(id);
  }

  deleteAll() {
    return this.repo.clear();
  }


}
