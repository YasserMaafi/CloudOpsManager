import { validateEnvironment } from './validate-environment.js';

describe('validateEnvironment', () => {
  it('does not impose production requirements on development', () => {
    const environment = { NODE_ENV: 'development' };

    expect(validateEnvironment(environment)).toBe(environment);
  });

  it('rejects missing production configuration without printing values', () => {
    expect(() => validateEnvironment({ NODE_ENV: 'production' })).toThrow(
      /DB_HOST, DB_PORT, DB_USERNAME/,
    );
  });

  it('rejects placeholder secrets and invalid ports', () => {
    const environment = {
      NODE_ENV: 'production',
      DB_HOST: 'database',
      DB_PORT: '5432',
      DB_USERNAME: 'cloudops',
      DB_PASSWORD: '25ff19b177c6431383920e4987301761',
      DB_DATABASE: 'cloudops',
      JWT_SECRET: 'replace-this-with-a-long-random-secret-value',
      JWT_EXPIRES_IN: '1h',
      PORT: '3001',
      FRONTEND_URL: 'https://cloudops.example.test',
      MONITORING_INTERVAL_SECONDS: '10',
      METRIC_RETENTION_DAYS: '30',
    };

    expect(() => validateEnvironment(environment)).toThrow(/JWT_SECRET/);
    expect(() =>
      validateEnvironment({
        ...environment,
        JWT_SECRET: 'a-valid-random-secret-value-that-is-long-enough',
        PORT: '70000',
      }),
    ).toThrow(/PORT/);
  });

  it('accepts complete production settings with strong secrets', () => {
    const environment = {
      NODE_ENV: 'production',
      DB_HOST: 'database',
      DB_PORT: '5432',
      DB_USERNAME: 'cloudops',
      DB_PASSWORD: '9d3e6fb46d42564898e4c15a9f219c76',
      DB_DATABASE: 'cloudops',
      JWT_SECRET: '3bb47eebc1324cae56fbc770b307149a',
      JWT_EXPIRES_IN: '1h',
      PORT: '3001',
      FRONTEND_URL: 'https://cloudops.example.test',
      MONITORING_INTERVAL_SECONDS: '10',
      METRIC_RETENTION_DAYS: '30',
    };

    expect(validateEnvironment(environment)).toBe(environment);
  });
});
