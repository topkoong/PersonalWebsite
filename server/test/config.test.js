import { expect, test } from 'vitest';
import { loadConfig } from '../src/config/environment.js';

const production = {
  NODE_ENV: 'production',
  SESSION_SECRET: 'x',
  MONGO_URI: 'mongodb://unused',
  SITE_URL: 'https://example.com',
};

test('local settings have safe defaults', () => {
  expect(loadConfig({})).toMatchObject({
    isProduction: false,
    port: 5050,
    siteUrl: 'http://localhost:5050',
    host: '127.0.0.1',
    google: null,
    allowDevLogin: false,
  });
});

test('the sample sign-in never works in production', () => {
  expect(loadConfig({ DEV_LOGIN: 'true' }).allowDevLogin).toBe(true);
  expect(loadConfig({ ...production, DEV_LOGIN: 'true' }).allowDevLogin).toBe(false);
});

test.each(['SESSION_SECRET', 'MONGO_URI', 'SITE_URL'])('production refuses to start without %s', name => {
  expect(() => loadConfig({ ...production, [name]: '' })).toThrow(`${name} is required`);
});

test('the public address never ends in a slash', () => {
  expect(loadConfig({ SITE_URL: 'https://example.com/' }).siteUrl).toBe('https://example.com');
});

test('Google sign-in needs both keys', () => {
  expect(loadConfig({ GOOGLE_CLIENT_ID: 'id' }).google).toBeNull();
  expect(loadConfig({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret' }).google).toEqual({
    clientID: 'id',
    clientSecret: 'secret',
  });
});
