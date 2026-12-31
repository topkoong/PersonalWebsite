import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();

await mongoose.connect(config.mongoUri);

const app = createApp(config, {
  sessionStore: MongoStore.create({ mongoUrl: config.mongoUri }),
});

app.listen(config.port, config.host, error => {
  if (error) throw error;
  console.log(`Website running at http://localhost:${config.port}`);
});
