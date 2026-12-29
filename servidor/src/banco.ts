// Contas, sessões, pedidos de troca de senha e a fila de e-mails, em um SQLite.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function abrirBanco(pasta: string): DatabaseSync {
  mkdirSync(pasta, { recursive: true });
  const banco = new DatabaseSync(join(pasta, 'grade.db'));
  banco.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS contas (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha TEXT NOT NULL,
      fixa INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      hash TEXT PRIMARY KEY,
      conta TEXT NOT NULL REFERENCES contas (id) ON DELETE CASCADE,
      expira INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS trocas (
      hash TEXT PRIMARY KEY,
      conta TEXT NOT NULL REFERENCES contas (id) ON DELETE CASCADE,
      expira INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS fila (
      id INTEGER PRIMARY KEY,
      destino TEXT NOT NULL,
      mensagem TEXT NOT NULL,
      tentativas INTEGER NOT NULL DEFAULT 0,
      proxima INTEGER NOT NULL,
      expira INTEGER NOT NULL
    );
  `);
  return banco;
}
