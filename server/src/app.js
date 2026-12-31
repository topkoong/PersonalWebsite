import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { createPassport } from './auth.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { Post } from './models/post.js';
import { Project } from './models/project.js';
import { authRoutes } from './routes/auth.js';
import { imageRoutes } from './routes/images.js';
import { ownedCollection } from './routes/ownedCollection.js';
import { profileRoutes } from './routes/profiles.js';
import { postSchema, projectSchema } from './schemas.js';

const clientBuild = fileURLToPath(new URL('../../client/dist', import.meta.url));
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

// Builds the app without connecting or listening, so tests can use it directly.
export function createApp(config, { sessionStore } = {}) {
  const app = express();
  const passport = createPassport(config);

  // Hosting platforms end HTTPS at a proxy in front of the app.
  if (config.production) app.set('trust proxy', 1);

  app.use(
    helmet({
      // Local runs use plain HTTP, so only force HTTPS in production.
      strictTransportSecurity: config.production,
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'https:'],
          'connect-src': ["'self'", 'https://api.github.com'],
          'font-src': ["'self'", 'data:'],
          'upgrade-insecure-requests': config.production ? [] : null,
        },
      },
    })
  );

  // Static files come first so they never touch the session store.
  app.use(express.static(clientBuild, { index: false }));

  app.use(express.json({ limit: '5mb' }));
  app.use(
    session({
      secret: config.sessionSecret,
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: THIRTY_DAYS,
        httpOnly: true,
        sameSite: 'lax',
        secure: config.production,
      },
    })
  );
  app.use(passport.initialize());
  app.use(passport.session());

  app.use(authRoutes(passport, config));
  app.use('/api/posts', ownedCollection(Post, postSchema, 'author'));
  app.use('/api/projects', ownedCollection(Project, projectSchema, 'creator'));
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
  if (!existsSync(clientBuild)) {
    return res.status(503).send('The front end is not built yet. Run "npm run build".');
  }
  res.sendFile('index.html', { root: clientBuild });
}
