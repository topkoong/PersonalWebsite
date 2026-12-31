// Reads every setting from the environment, so no other file touches process.env.
// See .env.example for what each value does.
export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const sessionSecret = env.SESSION_SECRET || env.COOKIE_KEY;
  if (production && !sessionSecret) {
    throw new Error('SESSION_SECRET is required in production');
  }
  if (production && !env.MONGO_URI) {
    throw new Error('MONGO_URI is required in production');
  }

  const google =
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { clientID: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET }
      : null;

  return {
    production,
    port: Number(env.PORT) || 5050,
    // Only reachable from this computer unless deployed.
    host: env.HOST || (production ? '0.0.0.0' : '127.0.0.1'),
    mongoUri: env.MONGO_URI || 'mongodb://127.0.0.1:27017/personal-website',
    sessionSecret: sessionSecret || 'local-development-only',
    google,
    // Signs you in as the sample user without Google. Never available in production.
    devLogin: !production && env.DEV_LOGIN === 'true',
  };
}
