import { Controller, Post, Body, Get, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, LoginResponseDto } from './dto/auth.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { RefreshTokenDto } from './dto/refresh.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiCreatedResponse({ description: 'User successfully registered.' })
  @ApiBadRequestResponse({ description: 'Email already exists or invalid data.' })
  register(@Body() dto: CreateUserDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Authenticate user and return JWT' })
  @ApiCreatedResponse({
    description: 'Returns the JWT access token.',
    type: LoginResponseDto
  })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials.' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }


  @Get('profile')
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'New access token generated' })
  @ApiUnauthorizedResponse()
  profile(@Req() req) {
    return req.user;
  }

  @Public()
  @Post('refresh-token')
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'User profile returned' })
  @ApiUnauthorizedResponse()
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto.refreshToken);
  }

  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout user and invalidate refresh token' })
  @ApiOkResponse({ description: 'User logged out successfully' })
  @ApiUnauthorizedResponse()
  logout(@Req() req) {
    return this.authService.logout(req.user.id);
  }

}


// auth explain : https://chatgpt.com/s/t_6954bfbb43688191a901832ca1823079
// https://chatgpt.com/s/t_6954ca4868d881918787131f36f8dd13