import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { createPassport } from './config/passport.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { Event } from './models/Event.js';
import { Post } from './models/Post.js';
import { Project } from './models/Project.js';
import { contentRoutes } from './routes/contentRoutes.js';
import { imageRoutes } from './routes/imageRoutes.js';
import { profileRoutes } from './routes/profileRoutes.js';
import { sessionRoutes } from './routes/sessionRoutes.js';
import { postSchema, projectSchema } from './validation/contentSchemas.js';
import { eventSchema } from './validation/eventSchema.js';

const CLIENT_BUILD = fileURLToPath(new URL('../../client/dist', import.meta.url));
const THIRTY_DAYS_IN_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Puts the app together. Requests pass through these steps from top to bottom.
 * It doesn't connect or listen, so tests can use it directly.
 */
export function createApp(config, { sessionStore } = {}) {
  const app = express();
  const passport = createPassport(config);

  // Hosting platforms end HTTPS at a proxy in front of the app.
  if (config.isProduction) app.set('trust proxy', 1);

  app.use(
    helmet({
      // Local runs use plain HTTP, so only force HTTPS in production.
      strictTransportSecurity: config.isProduction,
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'https:'],
          'connect-src': ["'self'", 'https://api.github.com'],
          'font-src': ["'self'", 'data:'],
          'upgrade-insecure-requests': config.isProduction ? [] : null,
        },
      },
    })
  );

  // Static files come first so they never touch the session store.
  app.use(express.static(CLIENT_BUILD, { index: false }));

  app.use(express.json({ limit: '5mb' }));
  app.use(
    session({
      secret: config.sessionSecret,
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: THIRTY_DAYS_IN_MS,
        httpOnly: true,
        sameSite: 'lax',
        secure: config.isProduction,
      },
    })
  );
  app.use(passport.initialize());
  app.use(passport.session());

  app.use(sessionRoutes(passport, config));
  app.use('/api/posts', contentRoutes(Post, postSchema));
  app.use('/api/projects', contentRoutes(Project, projectSchema));
  app.use('/api/events', contentRoutes(Event, eventSchema));
  app.use('/api/images', imageRoutes());
  app.use('/api', profileRoutes());
  app.use('/api', notFound);

  // Every other address is a page, which the client-side router handles.
  app.get('/*page', sendClient);
  app.get('/', sendClient);

  app.use(errorHandler);
  return app;
}

function sendClient(req, res) {
  if (!existsSync(CLIENT_BUILD)) {
    return res.status(503).send('The front end is not built yet. Run "npm run build".');
  }
  res.sendFile('index.html', { root: CLIENT_BUILD });
}
