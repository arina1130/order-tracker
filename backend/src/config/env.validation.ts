export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  JWT_ADMIN_SECRET: string;
  JWT_CLIENT_SECRET: string;
  JWT_EXPIRES_IN: string;
}

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const required = [
    'DATABASE_URL',
    'JWT_ADMIN_SECRET',
    'JWT_CLIENT_SECRET',
    'JWT_EXPIRES_IN',
  ];

  for (const key of required) {
    if (!config[key]) {
      throw new Error(`Missing required env var: ${key}`);
    }
  }

  return {
    NODE_ENV: String(config.NODE_ENV ?? 'development'),
    PORT: Number(config.PORT ?? 4000),
    DATABASE_URL: String(config.DATABASE_URL),
    JWT_ADMIN_SECRET: String(config.JWT_ADMIN_SECRET),
    JWT_CLIENT_SECRET: String(config.JWT_CLIENT_SECRET),
    JWT_EXPIRES_IN: String(config.JWT_EXPIRES_IN),
  };
}
