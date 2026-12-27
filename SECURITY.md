# Política de segurança

## Versões com suporte

Só a versão mais recente (branch `main`) recebe correções de segurança.

## Como reportar uma vulnerabilidade

**Não abra uma issue pública** e não divulgue a falha antes da correção.

1. Aba **Security** do repositório, **Report a vulnerability**
   (<https://github.com/henrique-molinari/grade/security/advisories/new>).
2. Descreva o problema, os passos para reproduzir, o navegador e o impacto. Não inclua dados pessoais.

## O que esperar

- Confirmação de recebimento em até **7 dias**.
- Avaliação e plano de correção em até **30 dias**, conforme a gravidade.

## Escopo

A Grade roda 100% no navegador, sem servidor, conta de usuário ou telemetria. Os dados ficam no
próprio dispositivo (IndexedDB). São relevantes, por exemplo:

- XSS em nomes, textos e questões digitados ou importados;
- falhas na validação de arquivos importados e de áudios gravados;
- envio de dados para fora do navegador;
- problemas no cache do modo offline.

Fora de escopo: ataques que exigem acesso físico ao dispositivo, falhas dos próprios navegadores e
engenharia social.
