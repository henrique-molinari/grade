// Sobe o servidor de produção com um banco vazio a cada rodada.
import { rmSync } from 'node:fs';

const pasta = 'e2e/.sessao/dados';
rmSync(pasta, { recursive: true, force: true });
Object.assign(process.env, {
  PORT: '4173',
  APP_ORIGIN: 'http://localhost:4173',
  DATA_DIR: pasta,
  STATIC_DIR: 'dist',
  // Porta fechada: nenhum e-mail sai do computador.
  SMTP_DESTINO: '127.0.0.1:1',
  FOLGA_LIMITES: '100',
});
// Endereço montado em tempo de execução: o servidor tem a própria checagem de tipos.
await import(new URL('../servidor/src/servidor.ts', import.meta.url).href);
