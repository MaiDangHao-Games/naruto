import fs from 'node:fs';
import path from 'node:path';

/**
 * Local LAN Account Sync middleware so accounts created on PC (localhost:5173)
 * are automatically available on Mobile (192.168.x.x:5173) and vice versa.
 */
export function localAccountSyncPlugin() {
  const dbPath = path.resolve(process.cwd(), '.local-accounts.json');

  const readDb = () => {
    try {
      if (!fs.existsSync(dbPath)) return [];
      const raw = fs.readFileSync(dbPath, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const writeDb = (accounts) => {
    try {
      fs.writeFileSync(dbPath, JSON.stringify(accounts, null, 2), 'utf-8');
    } catch {
      // Ignore write errors
    }
  };

  return {
    name: 'vanlam-local-account-sync',
    configureServer(server) {
      server.middlewares.use('/api/local-accounts', (req, res, next) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');

        if (req.method === 'GET') {
          res.end(JSON.stringify({ accounts: readDb() }));
          return;
        }

        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += String(chunk);
          });
          req.on('end', () => {
            try {
              const payload = JSON.parse(body || '{}');
              const incoming = Array.isArray(payload.accounts) ? payload.accounts : [];
              const existing = readDb();
              const byUser = new Map();

              for (const acc of existing) {
                if (acc && acc.username) {
                  byUser.set(String(acc.username).toLowerCase(), acc);
                }
              }
              for (const acc of incoming) {
                if (acc && acc.username) {
                  byUser.set(String(acc.username).toLowerCase(), {
                    ...acc,
                    username: String(acc.username).toLowerCase(),
                  });
                }
              }

              const merged = Array.from(byUser.values());
              writeDb(merged);
              res.end(JSON.stringify({ accounts: merged }));
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}
