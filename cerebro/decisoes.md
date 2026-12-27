---
tipo: decisao
status: aceita
resumo: "Decisões do produto, com o motivo de cada uma."
tags: [decisao]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Decisões (2026-12-27)

## Aplicação web na raiz do repositório
O protótipo Flutter foi removido e a aplicação TypeScript e React nasce na raiz. O estado final do protótipo fica na tag `legado-flutter`. Ver [[grade]].

## Pastas por camada, não por funcionalidade
Deixa as restrições de importação simples e verificáveis pelo lint. A alternativa, pastas por funcionalidade, agrupa melhor o que muda junto, mas complica as regras. Ver [[arquitetura-mvvm]].

## View pode importar models
Tipos e constantes, como as cores, são usados direto pela view. Repositório e banco continuam barrados.

## Cores das matérias em uma única fonte
Ficam só em `src/models/cores.ts`, não em CSS. O texto sobre cada cor é preto ou branco conforme o contraste, porque o branco fixo do protótipo falharia o nível AA em várias cores.

## Atualização do app só com aviso
O aviso oferece "Depois" ou "Atualizar", para não recarregar durante a escrita.

## Política de conteúdo só no build
O servidor de desenvolvimento injeta scripts e estilos inline.

## Versões
TypeScript 6.0.3 em vez de 7.x, porque o typescript-eslint exige versão abaixo de 6.1. O `.npmrc` só aceita versões publicadas há 7 dias ou mais e não roda scripts de instalação de terceiros. Há um override de `glob` no `workbox-build` para eliminar avisos de vulnerabilidade. Ver [[dependencias]].

## Licença proprietária
`LICENSE`, `SECURITY.md` e `docs/LICENCAS_TERCEIROS.md` acompanham o repositório. Titular: Henrique Molinari.
