import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const tmpDir = path.join(os.tmpdir(), `scholarshipowl-e2e-${process.pid}`);
fs.mkdirSync(tmpDir, { recursive: true });
const dbPath = path.join(tmpDir, 'e2e.db');

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      command: 'npm -w @app/api run dev',
      port: 4100,
      cwd: path.resolve(__dirname, '..', '..'),
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        PORT: '4100',
        DB_PATH: dbPath,
        CORS_ORIGIN: 'http://localhost:3100',
      },
    },
    {
      command: 'npm -w @app/web run dev -- --port 3100',
      port: 3100,
      cwd: path.resolve(__dirname, '..', '..'),
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        NUXT_PUBLIC_API_BASE_URL: 'http://localhost:4100',
      },
    },
  ],
});
