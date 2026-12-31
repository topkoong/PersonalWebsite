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
import { organizerRoutes } from './routes/organizerRoutes.js';
import { pageRoutes } from './routes/pageRoutes.js';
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
          // Profile pictures from Google, and pictures in old posts, are on other sites.
          'img-src': ["'self'", 'data:', 'https:'],
          // A profile can list someone's newest repositories.
          'connect-src': ["'self'", 'https://api.github.com'],
          'font-src': ["'self'", 'data:'],
          'upgrade-insecure-requests': config.isProduction ? [] : null,
        },
      },
    })
  );

  // Static files come first so they never touch the session store.
  app.use(express.static(CLIENT_BUILD, { index: false }));

  // Large enough for posts from 2018, which hold their pictures inside the text.
  app.use(express.json({ limit: '5mb' }));
  app.use(
    session({
      secret: config.sessionSecret,
      store: sessionStore,
      // Visitors who only read get no cookie and no session.
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: THIRTY_DAYS_IN_MS,
        httpOnly: true, // code on the page can't read it
        sameSite: 'lax', // other sites can't use it to publish in someone's name
        secure: config.isProduction, // only sent over HTTPS
      },
    })
  );
  app.use(passport.initialize());
  app.use(passport.session());

  // Search engines should list the pages, not the data behind them. Pictures are fine.
  app.use('/api', (req, res, next) => {
    if (!req.path.startsWith('/images/')) res.set('X-Robots-Tag', 'noindex');
    next();
  });
  app.use(sessionRoutes(passport, config));
  app.use('/api/posts', contentRoutes(Post, postSchema));
  app.use('/api/projects', contentRoutes(Project, projectSchema));
  app.use('/api/events', contentRoutes(Event, eventSchema));
  app.use('/api/images', imageRoutes());
  app.use('/api', organizerRoutes());
  app.use('/api', profileRoutes());
  app.use('/api', notFound);

  // Every other address is a page.
  app.use(pageRoutes(config, CLIENT_BUILD));

  app.use(errorHandler);
  return app;
}
