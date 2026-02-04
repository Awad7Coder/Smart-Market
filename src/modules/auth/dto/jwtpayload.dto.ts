import { UserRole } from "src/database/entities/user.entity";

export interface JwtPayload {
  sub: string;       
  role: UserRole;
  vendorId?: string;   
  email?: string;
  iat?: number;
  exp?: number;
}
