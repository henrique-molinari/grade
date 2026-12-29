// Só para testes: começo de um arquivo WebM, o bastante para a assinatura ser reconhecida.
const CABECALHO_WEBM = [0x1a, 0x45, 0xdf, 0xa3, 0x42, 0x82, 0x84, 0x77, 0x65, 0x62, 0x6d];

export const somWebm = (resto = 'som', type = 'audio/webm') =>
  new Blob([new Uint8Array(CABECALHO_WEBM), resto], { type });
