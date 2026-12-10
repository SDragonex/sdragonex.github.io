import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

const app = express();

app.use(express.static(PUBLIC_DIR, {
  extensions: ['html'],
  redirect: true,
}));

app.use((req, res) => {
  const isCs = req.path === '/cs' || req.path.startsWith('/cs/');
  const csNotFound = path.join(PUBLIC_DIR, 'cs', '404.html');
  const enNotFound = path.join(PUBLIC_DIR, '404.html');
  const target = isCs && fs.existsSync(csNotFound) ? csNotFound : enNotFound;
  if (fs.existsSync(target)) {
    res.status(404).sendFile(target);
  } else {
    res.status(404).send('Not Found');
  }
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

