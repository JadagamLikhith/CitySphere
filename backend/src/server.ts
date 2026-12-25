import 'dotenv/config';
import { createApp } from './app.js';
import { parseEnv } from './config/env.js';
import { createDatabase } from './db/client.js';

const env = parseEnv(process.env);
const database = createDatabase(env.databaseUrl);
const app = createApp({
  env,
  pingDatabase: () => database.ping(),
});

const server = app.listen(env.port, () => {
  process.stdout.write(
    `CitySphere API listening on http://localhost:${env.port} (${env.nodeEnv})\n`,
  );
});

async function shutdown(signal: string): Promise<void> {
  process.stdout.write(`Received ${signal}; shutting down gracefully...\n`);
  server.close(async () => {
    await database.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
