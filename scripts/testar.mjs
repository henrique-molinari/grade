// No Windows, um terminal em "c:\" (minúsculo) faz o Vitest carregar a si mesmo duas vezes
// e nenhum teste roda. Aqui ele sempre parte do caminho real do projeto.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = realpathSync.native(fileURLToPath(new URL('..', import.meta.url)));
const vitest = join(raiz, 'node_modules', 'vitest', 'vitest.mjs');
const { status } = spawnSync(process.execPath, [vitest, ...process.argv.slice(2)], {
  cwd: raiz,
  stdio: 'inherit',
});
process.exitCode = status ?? 1;
