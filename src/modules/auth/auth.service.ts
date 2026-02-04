import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from '../users/user.repository';
import { HashingProvider } from 'src/common/utils/hashing.provider';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/auth.dto';
import { User } from 'src/database/entities/user.entity';
import { NotificationsService } from '../notification/notification.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepo: UserRepository,
    private readonly jwtService: JwtService,
    private readonly hashingProvider: HashingProvider,
    private readonly notificationsService: NotificationsService,
  ) { }

  private async signToken(userId: string, email: string, role: string) {
    return this.jwtService.sign(
      { sub: userId, email, role },
      {
        audience: process.env.JWT_TOKEN_AUDIENCE,
        issuer: process.env.JWT_TOKEN_ISSUER,
      }
    );
  }

  private async signRefreshToken(userId: string) {
    return this.jwtService.signAsync(
      { sub: userId },
      { expiresIn: '7d' },
    );
  }

  async generateToken(user: User) {
    const [accessToken, refreshToken] = await Promise.all([
      this.signToken(user.id, user.email, user.role),
      this.signRefreshToken(user.id)
    ]);

    return {
      accessToken,
      refreshToken
    };
  }



  async register(createUserDto: CreateUserDto) {
    const existingUser = await this.usersRepo.findByEmail(createUserDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await this.hashingProvider.hashPassword(createUserDto.password);
    const user = await this.usersRepo.createUser({
      ...createUserDto,
      password: hashedPassword
    });

    const tokens = await this.generateToken(user);
    const { password, ...safeUser } = user;

    await this.notificationsService.createNotification(
      user.id,
      'You have registered  successfully'
    );

    return {
      user: safeUser,
      ...tokens
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersRepo.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await this.hashingProvider.comparePassword(
      loginDto.password,
      user.password,
    );
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }


    const accessToken = await this.signToken(
      user.id,
      user.email,
      user.role,
    );

    const refreshToken = await this.signRefreshToken(user.id);

    const hashedRefreshToken = await this.hashingProvider.hashPassword(refreshToken);

    await this.usersRepo.updateUser(user.id, {
      refreshToken: hashedRefreshToken,
    });

    await this.notificationsService.createNotification(
      user.id,
      'You have logged in successfully'
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },

    }

  }

  async refreshToken(refreshToken: string) {
    const payload = await this.jwtService.verifyAsync(refreshToken);

    const user = await this.usersRepo.findById(payload.sub);

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException();
    }

    const isValid = await this.hashingProvider.comparePassword(
      refreshToken,
      user.refreshToken,
    );

    if (!isValid) {
      throw new UnauthorizedException();
    }

    const newAccessToken = await this.signToken(
      user.id,
      user.email,
      user.role,
    );

    const newRefreshToken = await this.signRefreshToken(user.id);

    const hashedRefreshToken = await this.hashingProvider.hashPassword(newRefreshToken);

    await this.usersRepo.updateUser(user.id, {
      refreshToken: hashedRefreshToken,
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }


  async logout(userId: string) {
    await this.usersRepo.updateUser(userId, {
      refreshToken: undefined,
    });

    await this.notificationsService.createNotification(
      userId,
      'You have logged out successfully'
    );
    return { message: 'Logged out successfully' };
  }



}
