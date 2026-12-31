// Starts the site: connects to MongoDB, then listens for requests.
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { loadConfig } from './config/environment.js';
import { needsMigration } from './database/migrate.js';

const config = loadConfig();

await mongoose.connect(config.mongoUri);
if (await needsMigration(mongoose.connection.db)) {
  console.warn('This database uses the old field names. Back it up, then run "npm run migrate".');
}

const app = createApp(config, {
  sessionStore: MongoStore.create({ mongoUrl: config.mongoUri }),
});

app.listen(config.port, config.host, error => {
  if (error) throw error;
  console.log(`Website running at http://localhost:${config.port}`);
});
