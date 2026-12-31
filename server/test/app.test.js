import express from 'express';
import request from 'supertest';
import { expect, test, vi } from 'vitest';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/environment.js';

test('an unexpected error is logged, and hidden from the visitor', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const broken = express()
    .get('/', () => {
      throw new Error('secret detail');
    })
    .use(errorHandler);
  const { body } = await request(broken).get('/').expect(500);
  expect(body).toEqual({ message: 'Something went wrong on the server' });
  expect(log).toHaveBeenCalledOnce();
  log.mockRestore();
});

test('every answer carries the security headers', async () => {
  const production = {
    NODE_ENV: 'production',
    SESSION_SECRET: 'x',
    MONGO_URI: 'mongodb://unused',
    SITE_URL: 'https://example.com',
  };
  const { headers } = await request(createApp(loadConfig(production))).get('/api/nothing-here');
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers['strict-transport-security']).toBeTruthy();
});
