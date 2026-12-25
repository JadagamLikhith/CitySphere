import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    ALLOWED_ORIGINS: z.string().optional(),
    SESSION_COOKIE_NAME: z.string().min(1).default('cs_session'),
    SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(7),
    PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().min(5).max(120).default(30),
    AI_PROVIDER: z.enum(['local-grounded', 'gemini']).default('local-grounded'),
    AI_API_KEY: z.string().optional().default(''),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
    SEED_DEMO_ACCOUNTS: z
      .enum(['true', 'false'])
      .default('false')
      .transform((value) => value === 'true'),
  })
  .superRefine((data, ctx) => {
    const rawOrigins = data.ALLOWED_ORIGINS?.trim() ?? '';
    const origins = rawOrigins
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    if (data.NODE_ENV === 'production' && origins.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ALLOWED_ORIGINS'],
        message: 'ALLOWED_ORIGINS must be explicitly configured in production.',
      });
    }

    if (origins.includes('*')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ALLOWED_ORIGINS'],
        message: 'Wildcard "*" is not allowed in ALLOWED_ORIGINS when credentials are enabled.',
      });
    }

    if (data.AI_PROVIDER === 'gemini' && !data.AI_API_KEY.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['AI_API_KEY'],
        message: 'AI_API_KEY is required when AI_PROVIDER is "gemini".',
      });
    }
  });

export interface AppEnv {
  readonly nodeEnv: 'development' | 'test' | 'production';
  readonly port: number;
  readonly databaseUrl: string;
  readonly allowedOrigins: readonly string[];
  readonly sessionCookieName: string;
  readonly sessionTtlDays: number;
  readonly passwordResetTtlMinutes: number;
  readonly aiProvider: 'local-grounded' | 'gemini';
  readonly aiApiKey: string;
  readonly rateLimitWindowMs: number;
  readonly seedDemoAccounts: boolean;
}

export function parseEnv(raw: NodeJS.ProcessEnv): AppEnv {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const summary = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration — ${summary}`);
  }

  const data = parsed.data;
  const resolvedOrigins = (
    data.ALLOWED_ORIGINS !== undefined
      ? data.ALLOWED_ORIGINS
      : data.NODE_ENV === 'production'
        ? ''
        : 'http://localhost:4200,http://localhost:4000'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    nodeEnv: data.NODE_ENV,
    port: data.PORT,
    databaseUrl: data.DATABASE_URL,
    allowedOrigins: resolvedOrigins,
    sessionCookieName: data.SESSION_COOKIE_NAME,
    sessionTtlDays: data.SESSION_TTL_DAYS,
    passwordResetTtlMinutes: data.PASSWORD_RESET_TTL_MINUTES,
    aiProvider: data.AI_PROVIDER,
    aiApiKey: data.AI_API_KEY,
    rateLimitWindowMs: data.RATE_LIMIT_WINDOW_MS,
    seedDemoAccounts: data.SEED_DEMO_ACCOUNTS,
  };
}
