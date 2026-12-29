import { describe, expect, it } from 'vitest';
import { conteudoConfere, espacoParaGravar, passaDoTeto, pertoDoTeto } from './audio';
import { LIMITES } from './validacao';

const bytes = (...partes: (string | number)[]) =>
  new Uint8Array(
    partes.flatMap((p) => (typeof p === 'number' ? [p] : Array.from(p, (c) => c.charCodeAt(0)))),
  );

const webm = bytes(0x1a, 0x45, 0xdf, 0xa3, 0x42, 0x82, 0x84, 'webm');

describe('assinatura do áudio', () => {
  it.each([
    ['audio/webm', webm],
    ['audio/webm;codecs=opus', webm],
    ['audio/ogg', bytes('OggS', 0)],
    ['audio/mp4', bytes(0, 0, 0, 24, 'ftypisom')],
    ['audio/x-m4a', bytes(0, 0, 0, 24, 'ftypM4A ')],
    ['audio/mpeg', bytes('ID3', 4)],
    ['audio/mpeg', bytes(0xff, 0xfb, 0x90)],
    ['audio/aac', bytes(0xff, 0xf1, 0x50)],
    ['audio/wav', bytes('RIFF', 0, 0, 0, 0, 'WAVE')],
    ['audio/x-wav', bytes('RIFF', 0, 0, 0, 0, 'WAVE')],
  ])('aceita %s', (mime, inicio) => {
    expect(conteudoConfere(mime, inicio)).toBe(true);
  });

  it.each([
    ['audio/webm', bytes('<html><script>')],
    ['audio/webm', bytes(0x1a, 0x45, 0xdf, 0xa3, 'matroska')],
    ['audio/ogg', webm],
    ['audio/wav', bytes('RIFF', 0, 0, 0, 0, 'AVI ')],
    ['audio/mpeg', bytes(0xff, 0xf1)],
    ['audio/webm', bytes()],
    ['text/html', webm],
  ])('recusa %s com outro conteúdo', (mime, inicio) => {
    expect(conteudoConfere(mime, inicio)).toBe(false);
  });
});

describe('teto somado', () => {
  it('limita a gravação ao menor entre o limite do áudio e o que falta', () => {
    expect(espacoParaGravar(0)).toBe(LIMITES.bytesAudio);
    expect(espacoParaGravar(LIMITES.bytesAudioTotal - 10)).toBe(10);
    expect(espacoParaGravar(LIMITES.bytesAudioTotal + 10)).toBe(0);
  });

  it('aceita o total exato e recusa um byte a mais', () => {
    expect(passaDoTeto(LIMITES.bytesAudioTotal)).toBe(false);
    expect(passaDoTeto(LIMITES.bytesAudioTotal + 1)).toBe(true);
  });

  it('avisa a partir de 80%', () => {
    expect(pertoDoTeto(LIMITES.bytesAudioTotal * 0.8 - 1)).toBe(false);
    expect(pertoDoTeto(LIMITES.bytesAudioTotal * 0.8)).toBe(true);
  });
});
