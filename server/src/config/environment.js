/**
 * Reads every setting from the environment, so no other file touches process.env.
 * See .env.example for what each value does.
 */
export function loadConfig(env = process.env) {
  const isProduction = env.NODE_ENV === 'production';
  if (isProduction) {
    for (const name of ['SESSION_SECRET', 'MONGO_URI']) {
      if (!env[name]) throw new Error(`${name} is required in production`);
    }
  }

  const hasGoogleKeys = env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET;
  return {
    isProduction,
    port: Number(env.PORT) || 5050,
    // Only reachable from this computer unless deployed.
    host: env.HOST || (isProduction ? '0.0.0.0' : '127.0.0.1'),
    mongoUri: env.MONGO_URI || 'mongodb://127.0.0.1:27017/personal-website',
    sessionSecret: env.SESSION_SECRET || 'local-development-only',
    google: hasGoogleKeys ? { clientID: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } : null,
    // Signs you in as a sample person without Google. Never available in production.
    allowDevLogin: !isProduction && env.DEV_LOGIN === 'true',
  };
}
