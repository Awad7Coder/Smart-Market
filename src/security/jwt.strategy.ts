import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserRepository } from 'src/modules/users/user.repository';

/**Passport is:
A middleware framework that handles authentication strategies 
Examples of strategies:
jwt
local
google
facebook*/

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userRepo: UserRepository,) {

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
      audience: process.env.JWT_TOKEN_AUDIENCE,
      issuer: process.env.JWT_TOKEN_ISSUER,
    });

  }

async validate(payload: any) {
  // If you trust the JWT signature, you don't HAVE to check the DB every time
  return { 
    id: payload.sub, 
    email: payload.email, 
    role: payload.role 
  };
}
/**CRITICAL RULE
Whatever you return from validate() becomes request.user
So after:
return user;
You get:
request.user = user; */
}
