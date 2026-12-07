import 'dotenv/config';
import { createApp } from './app.js';
import { startCleanupJob } from './utils/cleanup.js';

const PORT = process.env.PORT || 3001;
const app = createApp();

startCleanupJob();

app.listen(PORT, () => {
  console.log(`SalesAnalyst API listening on http://localhost:${PORT}`);
});
