# Deployment Checklist (VPS + PM2 + Caddy)

Single-server deployment of the two workspaces:

| App | What it is | Served by |
| --- | --- | --- |
| `apps/api` (`@pistachio/api`) | Hono Node server on port `3000`, SQLite via libSQL | PM2, behind Caddy |
| `apps/dashboard` (`@pistachio/dashboard`) | Vite + React SPA, calls the API via `VITE_API_URL` | Caddy static files |

Assumed layout and domains:

- Repo on the server at `/var/www/pistachio`
- Dashboard: `https://dashboard.pistachio.bghub.ir`
- API: `https://api.pistachio.bghub.ir`
- Caddy terminates TLS (automatic Let's Encrypt) and proxies to `127.0.0.1:3000`

> The CORS allow-list in `apps/api/src/app.ts` is hardcoded to
> `https://dashboard.pistachio.bghub.ir`. If you deploy under another domain,
> update that array **and** rebuild the API.

---

## 1. Server prerequisites

- [ ] Ubuntu 24.04 LTS VPS with at least 1 vCPU / 1 GB RAM / 10 GB disk
- [ ] SSH key login works for a non-root sudo user; password login disabled
- [ ] Firewall allows only SSH, HTTP, and HTTPS; port `3000` is not exposed
- [ ] Node.js LTS (22+) and npm installed
- [ ] `git`, build tools (needed by `argon2`), and the `sqlite3` CLI installed
- [ ] Caddy installed, enabled, and running
- [ ] PM2 installed globally

## 2. DNS

- [ ] `A` record `dashboard.pistachio.bghub.ir` → VPS IPv4
- [ ] `A` record `api.pistachio.bghub.ir` → VPS IPv4
- [ ] (Optional) `AAAA` records only if the server has working IPv6
- [ ] Wait for propagation: `dig +short dashboard.pistachio.bghub.ir`

## 3. Get the code onto the server

```sh
sudo mkdir -p /var/www
sudo chown "$USER":"$USER" /var/www
git clone git@github.com:iddcd26/pistachio.git /var/www/pistachio
cd /var/www/pistachio
npm ci
```

- [ ] `npm ci` succeeds at the **repo root** (it installs both workspaces)
- [ ] Keep the checkout in a directory Caddy can read (or ensure `o+x` on parents)

## 4. API configuration and secrets

```sh
cd /var/www/pistachio/apps/api
cp .env.example .env
```

Edit `.env` and set:

- [ ] `DB_FILE_NAME=file:/var/www/pistachio/apps/api/local.db` (absolute path —
      PM2's working directory should not be relied on)
- [ ] `JWT_SECRET=` long random value, e.g. `openssl rand -hex 48`
- [ ] `VAPID_SUBJECT=mailto:admin@example.com` (a real contact address)
- [ ] `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` — generate once and keep forever:

```sh
npm run push:generate-keys
```

> Changing VAPID keys invalidates every existing browser push subscription.
> Changing `JWT_SECRET` logs every admin out. Keep the same values across
> restarts and redeploys.

- [ ] `chmod 600 .env`

## 5. Database and static storage

The API creates/uses a single SQLite file. Back it up before first write.

- [ ] First deploy, apply the schema (no `drizzle/` migrations are committed yet):

```sh
cd /var/www/pistachio/apps/api
npm run db:push
```

  If you switch to generated migrations later: commit `apps/api/drizzle/`,
  then use `npm run db:migrate` on each deploy.

- [ ] (Optional) seed initial data: `npm run db:seed`
- [ ] Create the API storage directory served at `/storage/*`:

```sh
mkdir -p /var/www/pistachio/apps/api/storage
```

- [ ] Confirm `local.db`, `local.db-wal`, `local.db-shm` and `storage/` are
      writable by the deploy user and **outside** `dist/` (never deleted by builds)

## 6. Build both apps

```sh
cd /var/www/pistachio

npm run build -w @pistachio/api

VITE_API_URL=https://api.pistachio.bghub.ir \
  npm run build -w @pistachio/dashboard
```

- [ ] `apps/api/dist/index.js` exists
- [ ] `apps/api/llms.txt` is still present next to `dist/` (read at runtime)
- [ ] `apps/dashboard/dist/index.html` and `dist/sw.js` exist
- [ ] `VITE_API_URL` is baked in at build time; set it **before** building
- [ ] Rebuild the dashboard whenever `VITE_API_URL` or frontend code changes

## 7. Run the API with PM2

Create `/var/www/pistachio/ecosystem.config.cjs`:

```js
module.exports = {
  apps: [
    {
      name: "pistachio-api",
      cwd: "/var/www/pistachio/apps/api",
      script: "dist/index.js",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "300M",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
      },
    },
  ],
};
```

> `NODE_ENV=production` is required: auth cookies are only marked `Secure` in
> production, and the API only returns OTP codes in responses when **not** in
> production.

- [ ] The API reads `PORT` from the environment and falls back to `3000`
- [ ] If you change `PORT`, update the `reverse_proxy` target in the Caddyfile
- [ ] Start it:

```sh
cd /var/www/pistachio
pm2 start ecosystem.config.cjs
pm2 status
pm2 logs pistachio-api --lines 50
```

- [ ] Persist across reboots:

```sh
pm2 save
pm2 startup systemd
# run the command PM2 prints, then:
pm2 save
```

- [ ] Open only to localhost via Caddy; do **not** allow `3000` through `ufw`

## 8. Caddy config

Edit `/etc/caddy/Caddyfile`:

```caddyfile
dashboard.pistachio.bghub.ir {
	root * /var/www/pistachio/apps/dashboard/dist
	encode gzip zstd
	try_files {path} /index.html
	file_server
	header {
		X-Content-Type-Options nosniff
		Referrer-Policy strict-origin-when-cross-origin
	}
}

api.pistachio.bghub.ir {
	encode gzip zstd
	reverse_proxy 127.0.0.1:3000
}
```

- [ ] Validate and reload:

```sh
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
sudo systemctl status caddy
```

- [ ] Certificates issued (check `journalctl -u caddy -n 50`)
- [ ] `try_files` fallback is present so React Router deep links work
- [ ] Static asset caching is handled by Caddy defaults; don't cache `sw.js`
      aggressively if you add cache headers later

## 9. Verify the deployment

- [ ] API health/text: `curl -i https://api.pistachio.bghub.ir/`
- [ ] API reference: `curl -i https://api.pistachio.bghub.ir/llms.txt`
- [ ] Public products: `curl -i https://api.pistachio.bghub.ir/products`
- [ ] Dashboard loads over HTTPS and deep links do not 404
- [ ] Login works and the auth cookie is `Secure`
- [ ] No CORS errors in the browser console (origin must match `app.ts`)
- [ ] Push notifications work (requires HTTPS):
      log in as admin, enable notifications, then create an order with
      `npm run order:create -- ...` and confirm the push arrives
- [ ] Images served from `/storage/...` load through the API domain
- [ ] `pm2 status` shows `online`; `pm2 logs pistachio-api` has no startup errors

## 10. Backups

Back up the SQLite database and uploaded images **together**.

- [ ] Daily DB backup using SQLite's online backup (safe while running):

```sh
mkdir -p /var/backups/pistachio
sqlite3 /var/www/pistachio/apps/api/local.db \
  ".backup '/var/backups/pistachio/pistachio-$(date +%F).db'"
```

  Add to `crontab -e` (e.g. 03:15 daily):

```cron
15 3 * * * sqlite3 /var/www/pistachio/apps/api/local.db ".backup '/var/backups/pistachio/pistachio-$(date +\%F).db'" && find /var/backups/pistachio -name 'pistachio-*.db' -mtime +14 -delete
```

- [ ] Also copy `/var/www/pistachio/apps/api/storage/` (rsync/tar)
- [ ] Ship backups off the VPS (object storage or another host)
- [ ] Test a restore once: stop PM2, replace `local.db`, start PM2

## 11. Redeploy routine

```sh
cd /var/www/pistachio
git pull --ff-only
npm ci

# 1. database changes (if any)
npm run db:migrate -w @pistachio/api   # or db:push while there are no migrations

# 2. rebuild
npm run build -w @pistachio/api
VITE_API_URL=https://api.pistachio.bghub.ir npm run build -w @pistachio/dashboard

# 3. restart
pm2 reload pistachio-api
pm2 save
```

- [ ] Back up `local.db` before running migrations
- [ ] `pm2 reload` (not `restart`) for zero-downtime; with `fork` mode a restart
      is fine but causes a few seconds of downtime
- [ ] `sudo systemctl reload caddy` only if the Caddyfile changed
- [ ] Re-run the smoke checks from section 9

## 12. Operations notes

- Logs: `pm2 logs pistachio-api`, `pm2 monit`, `journalctl -u caddy -f`
- Restart API: `pm2 restart pistachio-api`
- Do not run two API instances against the same SQLite file; keep
  `instances: 1` / `exec_mode: "fork"` unless you move to a server DB
- Run destructive scripts (`db:seed`, `db:push --force`) only after a backup
- Rotate secrets by editing `.env` and reloading PM2; changing `JWT_SECRET`
  forces all admins to log in again
- Keep Node and npm patched, and update dependencies deliberately (not on the
  server during an incident)
- Monitor disk space for `local.db`, its WAL files, `storage/`, and PM2 logs
- Restrict SSH and keep the OS updated (`unattended-upgrades` recommended)
