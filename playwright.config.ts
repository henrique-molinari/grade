import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173';

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/preparar.ts',
  forbidOnly: true,
  reporter: 'list',
  use: {
    baseURL: url,
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    storageState: 'e2e/.sessao/estado.json',
  },
  projects: [
    { name: 'desktop-claro', use: { ...devices['Desktop Chrome'], colorScheme: 'light' } },
    { name: 'celular-escuro', use: { ...devices['Pixel 7'], colorScheme: 'dark' } },
  ],
  // O mesmo servidor da produção, com banco descartável e e-mail para lugar nenhum.
  webServer: {
    command: 'node e2e/servidor.mjs',
    url,
    reuseExistingServer: false,
  },
});
