import Joi from "joi";

export default Joi.object({
    ENV_MODE: Joi.string().valid('development', 'production', 'test').default('production'),
    DB_PORT: Joi.number().port().default(5432),
    DB_USERNAME: Joi.string().required(),
    DB_PASSWORD: Joi.string().required(),
    DB_NAME: Joi.string().required(),
    DB_HOST: Joi.string().required(),
    DB_TYPE: Joi.string().valid('postgres').required(),
    DB_SYNC: Joi.boolean().default(false),
    AUTO_LOAD: Joi.boolean().default(false),

    JWT_SECRET: Joi.string().required(),
    JWT_TOKEN_EXPIRES_IN: Joi.number().required(),
    REFRESH_TOKEN_EXPIRES_IN: Joi.number().required(),
    JWT_TOKEN_AUDIENCE: Joi.string().required(),
    JWT_TOKEN_ISSUER: Joi.string().required(),
    
    REDIS_HOST: Joi.string().required(),
    REDIS_PORT: Joi.number().port().default(6379),
    REDIS_TTL: Joi.number().default(3600)
})