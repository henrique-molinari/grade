// Gera os ícones e os logos do cabeçalho a partir de assets/logos.
// Não altera o desenho: só apara a área vazia, redimensiona e dá margem.
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const destino = 'public/icones';
const logoPreto = 'assets/logos/logo-grade-preto.png';
const logoBranco = 'assets/logos/logo-grade-branco.png';
const transparente = { r: 0, g: 0, b: 0, alpha: 0 };

/**
 * @param {string} origem
 * @param {string} arquivo
 * @param {{ lado: number, ocupacao: number, fundo?: string }} opcoes ocupacao: fração do lado usada pelo logo
 */
async function gerar(origem, arquivo, { lado, ocupacao, fundo }) {
  const interno = Math.round(lado * ocupacao);
  const logo = await sharp(origem)
    .trim({ background: transparente })
    .resize(interno, interno, { fit: 'contain', background: transparente })
    .png()
    .toBuffer();
  await sharp({
    create: { width: lado, height: lado, channels: 4, background: fundo ?? transparente },
  })
    .composite([{ input: logo, gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile(`${destino}/${arquivo}`);
}

await mkdir(destino, { recursive: true });
await Promise.all([
  gerar(logoPreto, 'logo-preto.png', { lado: 160, ocupacao: 0.9 }),
  gerar(logoBranco, 'logo-branco.png', { lado: 160, ocupacao: 0.9 }),
  gerar(logoPreto, 'favicon-48.png', { lado: 48, ocupacao: 0.84, fundo: '#ffffff' }),
  gerar(logoPreto, 'apple-touch-180.png', { lado: 180, ocupacao: 0.68, fundo: '#ffffff' }),
  gerar(logoPreto, 'icone-192.png', { lado: 192, ocupacao: 0.74, fundo: '#ffffff' }),
  gerar(logoPreto, 'icone-512.png', { lado: 512, ocupacao: 0.74, fundo: '#ffffff' }),
  // Zona segura do maskable: círculo de 80% do lado; um quadrado de 54% cabe inteiro nele.
  gerar(logoPreto, 'icone-maskable-512.png', { lado: 512, ocupacao: 0.54, fundo: '#ffffff' }),
]);
