import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173';

/** Sessão pronta, para os testes começarem já dentro do app. */
const sessao = {
  cookies: [],
  origins: [
    {
      origin: url,
      localStorage: [
        {
          name: 'grade:contas',
          value: JSON.stringify([
            {
              id: '00000000-0000-4000-8000-000000000000',
              nome: 'Ana',
              email: 'ana@exemplo.com',
              sal: '',
              hash: '',
              banco: 'grade',
            },
          ]),
        },
        { name: 'grade:sessao', value: '00000000-0000-4000-8000-000000000000' },
      ],
    },
  ],
};

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: url, locale: 'pt-BR', trace: 'retain-on-failure', storageState: sessao },
  projects: [
    { name: 'desktop-claro', use: { ...devices['Desktop Chrome'], colorScheme: 'light' } },
    { name: 'celular-escuro', use: { ...devices['Pixel 7'], colorScheme: 'dark' } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url,
    reuseExistingServer: false,
  },
});
