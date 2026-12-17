const productionRequiredVariables = [
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_DATABASE',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'PORT',
  'FRONTEND_URL',
  'MONITORING_INTERVAL_SECONDS',
  'METRIC_RETENTION_DAYS',
] as const;

export function validateEnvironment<T extends Record<string, unknown>>(
  environment: T,
): T {
  if (environment.NODE_ENV !== 'production') {
    return environment;
  }

  const missing = productionRequiredVariables.filter((key) => {
    const value = environment[key];
    return typeof value !== 'string' || value.trim() === '';
  });
  if (missing.length > 0) {
    throw new Error(
      `Missing required production environment variables: ${missing.join(', ')}`,
    );
  }

  const jwtSecret = environment.JWT_SECRET as string;
  if (jwtSecret.length < 32 || /replace|change.?me|example/i.test(jwtSecret)) {
    throw new Error(
      'JWT_SECRET must be a non-placeholder value of at least 32 characters',
    );
  }

  const databasePassword = environment.DB_PASSWORD as string;
  if (
    databasePassword.length < 16 ||
    /replace|change.?me|example|password/i.test(databasePassword)
  ) {
    throw new Error(
      'DB_PASSWORD must be a non-placeholder value of at least 16 characters',
    );
  }

  for (const key of ['DB_PORT', 'PORT'] as const) {
    const port = Number(environment[key]);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error(`${key} must be an integer between 1 and 65535`);
    }
  }

  for (const key of [
    'MONITORING_INTERVAL_SECONDS',
    'METRIC_RETENTION_DAYS',
  ] as const) {
    const value = Number(environment[key]);
    if (!Number.isSafeInteger(value) || value <= 0) {
      throw new Error(`${key} must be a positive integer`);
    }
  }

  return environment;
}
