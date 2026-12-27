---
tipo: modulo
status: concluido
resumo: "Base web, identidade visual, navegação inicial e offline."
tags: [modulo, m0]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M0: Fundação e fim do Flutter

Caminho: raiz do repositório. Verificado em 2026-12-27.

## Entregue
- Remoção do Flutter (`41a89c9`) e base com TypeScript, lint e build (`cfbf733`).
- Identidade visual nova e ícones do app (`b0ea6cc`).
- Estrutura MVVM, temas e navegação inicial (`883dd13`).
- Testes de rotas, contraste, arquitetura e offline (`572885e`).
- Licença, política de segurança e licenças de terceiros (`157541e`).

## Verificado
- Lint e tipos sem erro; 75/75 testes; build ok.
- 8/8 testes de ponta a ponta no Chromium (desktop claro e celular escuro), rodados numa cópia temporária dos mesmos arquivos: logo por tema, sem erro nem recurso externo, política de conteúdo, manifesto e ícones, offline.
- `npm audit`: 0 vulnerabilidades.
- Aviso de versão nova exercitado com duas versões servidas.

## Revisões
- Conformidade: sem bloqueantes; os furos do lint e o teste da tela de erro foram corrigidos, e a regra da view foi registrada em [[decisoes]].
- Segurança: nenhuma crítica, alta ou média; 4 baixas. Corrigidas: `.gitignore` para arquivos de chave e nome do CSS de temas. Recarga das outras abas fechada no M8 (formulário alterado segura a recarga). Aberta: proteção contra moldura, que depende do cabeçalho da hospedagem ([[m8-entrega]]). Ver [[estado]].

## Não verificado
- Instalar o app de fato e conferir o ícone no iOS e no Android.
- Firefox e Safari.
- Cabeçalhos da hospedagem, ainda não definida.

Relacionadas: [[arquitetura-mvvm]], [[contratos]], [[dependencias]], [[glossario]], [[index]].
