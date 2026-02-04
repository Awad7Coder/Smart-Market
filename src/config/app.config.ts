import { registerAs } from "@nestjs/config";

export default registerAs('appConfig', () => ({
  environment: process.env.ENV_MODE ?? 'development',
  isProduction: process.env.ENV_MODE === 'production',
}))