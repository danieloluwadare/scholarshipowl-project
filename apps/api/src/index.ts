import { createApp } from './app.js';
import { initDb } from './db/index.js';
import { seedIfEmpty } from './db/seed.js';

const PORT = Number(process.env.PORT ?? 4000);

initDb();
seedIfEmpty();

const app = createApp();

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] listening on http://localhost:${PORT}`);
});
