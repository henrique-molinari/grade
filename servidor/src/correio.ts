// Monta, assina, enfileira e envia os e-mails.
import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { assinar } from './dkim.ts';
import { entregar, FalhaSmtp } from './smtp.ts';

const ESPERAS_MS = [60_000, 5 * 60_000, 10 * 60_000];

export interface Config {
  dominio: string;
  remetente: string;
  privada: string;
  destino?: { host: string; porta: number } | undefined;
}

const emBase64 = (texto: string) => `=?UTF-8?B?${Buffer.from(texto).toString('base64')}?=`;

export function montarMensagem(config: Config, para: string, assunto: string, texto: string) {
  const corpo = `${(Buffer.from(texto).toString('base64').match(/.{1,76}/g) ?? []).join('\r\n')}\r\n`;
  const cabecalhos: [string, string][] = [
    ['From', `Grade <${config.remetente}>`],
    ['To', `<${para}>`],
    ['Subject', emBase64(assunto)],
    ['Date', new Date().toUTCString().replace('GMT', '+0000')],
    ['Message-ID', `<${randomUUID()}@${config.dominio}>`],
    ['MIME-Version', '1.0'],
    ['Content-Type', 'text/plain; charset=utf-8'],
    ['Content-Transfer-Encoding', 'base64'],
  ];
  const assinatura = assinar(cabecalhos, corpo, config.dominio, config.privada);
  const todos: [string, string][] = [['DKIM-Signature', assinatura], ...cabecalhos];
  return `${todos.map(([nome, valor]) => `${nome}: ${valor}`).join('\r\n')}\r\n\r\n${corpo}`;
}

export function abrirCorreio(banco: DatabaseSync, config: Config) {
  let ocupado = false;

  /** Tenta o que está na vez. Nada de endereço completo nem de conteúdo no log. */
  async function processar(agora = Date.now()): Promise<void> {
    if (ocupado) return;
    ocupado = true;
    try {
      banco.prepare('DELETE FROM fila WHERE expira < ?').run(agora);
      const vez = banco.prepare('SELECT * FROM fila WHERE proxima <= ? LIMIT 10').all(agora);
      for (const item of vez) {
        const id = Number(item.id);
        const para = String(item.destino);
        const dominio = para.slice(para.lastIndexOf('@') + 1);
        try {
          await entregar({
            de: config.remetente,
            para,
            mensagem: String(item.mensagem),
            nome: config.dominio,
            destino: config.destino,
          });
          banco.prepare('DELETE FROM fila WHERE id = ?').run(id);
          console.log(`E-mail entregue a ${dominio}.`);
        } catch (erro) {
          const tentativas = Number(item.tentativas);
          const espera = ESPERAS_MS[tentativas];
          const motivo = erro instanceof Error ? erro.message : 'falha desconhecida';
          console.error(`E-mail para ${dominio} não saiu: ${motivo}`);
          if (espera === undefined || (erro instanceof FalhaSmtp && erro.definitiva)) {
            banco.prepare('DELETE FROM fila WHERE id = ?').run(id);
          } else {
            banco
              .prepare('UPDATE fila SET tentativas = ?, proxima = ? WHERE id = ?')
              .run(tentativas + 1, agora + espera, id);
          }
        }
      }
    } finally {
      ocupado = false;
    }
  }

  return {
    processar,
    enfileirar(para: string, assunto: string, texto: string, validade: number): void {
      const agora = Date.now();
      banco
        .prepare('INSERT INTO fila (destino, mensagem, proxima, expira) VALUES (?, ?, ?, ?)')
        .run(para, montarMensagem(config, para, assunto, texto), agora, agora + validade);
      void processar();
    },
  };
}

export type Correio = ReturnType<typeof abrirCorreio>;
