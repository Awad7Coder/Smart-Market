import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/role.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { UserRole } from 'src/database/entities/user.entity';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {

    //Without Reflector → decorators are useless.
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
      //Method → Controller → Global
    );

    if (isPublic) return true;

    /**Why the name getAllAndOverride?
        Because:
        It checks multiple places
        The first one wins */


    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(), // specific method
      context.getClass(),// specific controller
    ]);

    /** What that mean ==> 
     * “Give me the roles metadata
        from the method first
        if not found, from the controller” */
    if (!requiredRoles) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    /**Where does request.user come from?
From AuthGuard (JWT)
Flow:
JWT AuthGuard
  ↓
Validate token
  ↓
Attach user to request
  ↓
RolesGuard reads request.user
Example:
request.user = { id: 1, role: 'admin' } */
    if (!user) {
      console.error('ROLES GUARD ERROR: No user found on request object!');
      return false;
    }

    // Check if user role is in required roles
    return requiredRoles.some(role => role.toUpperCase() === user.role.toUpperCase());
  }
}

// Guard note : https://chatgpt.com/s/t_6955517d126c81918847448a3c656443
// https://chatgpt.com/s/t_695554dd4e988191893495f3ade176ca
// https://chatgpt.com/s/t_6955578d3b688191a9ca51581e709674
// https://chatgpt.com/s/t_69555879d0d881919230de1fa42fd732
// note : https://chatgpt.com/s/t_69556e29faa8819194ab587acfbfc10b

/**| Feature       | Example             |
| ------------- | ------------------- |
| Guards        | Roles, Auth, Public |
| Interceptors  | Caching, logging    |
| Pipes         | Validation rules    |
| Filters       | Exception handling  |
| Swagger       | `@ApiProperty()`    |
| Serialization | `@Exclude()`        |
| Rate limiting | `@Throttle()`       |
 */