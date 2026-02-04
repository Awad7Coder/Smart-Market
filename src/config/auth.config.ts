import { registerAs } from "@nestjs/config";

export default registerAs('authConfig', () => ({
    secret: process.env.JWT_SECRET,
    expiredIn: parseInt(process.env.JWT_TOKEN_EXPIRES_IN ?? '3600'),
    refreshToken: parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN ?? '86000'),
    audience: process.env.JWT_TOKEN_AUDIENCE,
    issuer: process.env.JWT_TOKEN_ISSUER
}))