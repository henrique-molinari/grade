<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logos/logo-grade-branco.png">
    <img src="assets/logos/logo-grade-preto.png" alt="Logo da Grade" width="180">
  </picture>
</p>

<h1 align="center">Grade</h1>

<p align="center">
  <strong>Matérias, tarefas e materiais de estudo em um só lugar, contra a procrastinação e a desorganização.</strong><br>
  Funciona no navegador, sem conta, sem servidor e também sem internet.
</p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-000000?logo=typescript&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-000000?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-000000?logo=vite&logoColor=white">
  <img alt="PWA" src="https://img.shields.io/badge/PWA-offline-000000?logo=pwa&logoColor=white">
  <img alt="Vitest e Playwright" src="https://img.shields.io/badge/testes-Vitest%20%2B%20Playwright-000000">
  <img alt="Sem backend" src="https://img.shields.io/badge/backend-nenhum-000000">
  <img alt="Licença proprietária" src="https://img.shields.io/badge/licen%C3%A7a-propriet%C3%A1ria-000000">
</p>

<p align="center">
  <a href="#sobre">Sobre</a> ·
  <a href="#funcionalidades">Funcionalidades</a> ·
  <a href="#início-rápido">Início rápido</a> ·
  <a href="#arquitetura">Arquitetura</a> ·
  <a href="#privacidade">Privacidade</a> ·
  <a href="#limitações-conhecidas">Limitações</a> ·
  <a href="#segurança">Segurança</a> ·
  <a href="#licença">Licença</a>
</p>

---

## Sobre

A **Grade** é um planner de estudos. Cada matéria ganha uma cor e reúne o quadro de tarefas, os resumos em texto e áudio, a grade da semana e os exercícios. Tudo fica gravado no próprio dispositivo.

## Funcionalidades

| Área | O que faz |
| --- | --- |
| **Conta** | Entrar com e-mail e senha e trocar a senha por um link enviado por e-mail. **Login teste** preenche uma conta com exemplos. |
| **Início** | Números, horários de hoje e prazos dos próximos 7 dias. |
| **Matérias** | Criar, editar e excluir, com 10 cores. Excluir apaga junto tudo o que é da matéria. |
| **Kanban** | Etapas renomeáveis, que dá para adicionar, remover e reordenar; lado a lado ou empilhadas; cartão só com o título ou completo; cores próprias para cada etapa, cartões, títulos, descrição e prazo; arrastar com o dedo, o mouse ou o teclado. |
| **Resumos** | Vários por matéria, com salvamento automático. |
| **Planner** | Grade semanal de blocos de estudo, aviso de horários sobrepostos e tarefas com prazo no dia. |
| **Exercícios** | Questões de múltipla escolha criadas por você, prática com correção e histórico. |
| **Áudios** | Gravar, ouvir, renomear e excluir resumos falados. |
| **Seus dados** | Exportar e importar tudo em um arquivo JSON. |

Há tema claro e escuro, que começa pelo do sistema e pode ser trocado na barra, e o app pode ser instalado como PWA.

## Início rápido

Pré-requisito: [Node.js](https://nodejs.org) 24.15 ou mais novo.

```powershell
git clone https://github.com/henrique-molinari/grade.git
cd grade
npm ci
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Confere os tipos e gera `dist/` |
| `npm run preview` | Serve o que foi gerado em `dist/` |
| `npm run lint` | ESLint, incluindo as regras de camadas, e Prettier |
| `npm run typecheck` | Só a checagem de tipos |
| `npm test` | Testes unitários e de componentes |
| `npm run e2e` | Testes no navegador |

Antes do primeiro `npm run e2e`, baixe o navegador dos testes com `npx playwright install chromium`.

### Instalar no dispositivo

Com o app aberto a partir de um endereço `https` ou de `localhost`, use a opção **Instalar** do navegador (no iPhone, **Compartilhar → Adicionar à Tela de Início**). Depois da primeira visita ele abre sem internet.

## Arquitetura

MVVM, com as fronteiras entre as camadas verificadas pelo lint.

| Camada | Pasta | Responsabilidade |
| --- | --- | --- |
| **Model** | `src/models` | Tipos, validação com Zod e regras de negócio |
| **Repository** | `src/repositories` | Único lugar que acessa o armazenamento (IndexedDB com Dexie) |
| **ViewModel** | `src/viewmodels` | Hooks com o estado e as ações, sem JSX |
| **View** | `src/views` | Componentes que desenham a tela e chamam o ViewModel |

As regras de negócio estão em [docs/regras-de-negocio.md](docs/regras-de-negocio.md). As notas do projeto, em [cerebro/](cerebro/index.md), abrem como cofre no Obsidian.

## Privacidade

O servidor guarda **só a conta**: nome, e-mail e o hash da senha (scrypt). Matérias, tarefas, resumos, áudios e exercícios **ficam no aparelho**, separados por conta, e não são enviados. Não há telemetria. O microfone só é pedido quando você começa a gravar.

Os dados não são criptografados no aparelho: o login separa as contas, não protege de quem tem acesso a ele. **Limpar os dados do site apaga tudo**, então exporte uma cópia de vez em quando na página **Dados**.

## Publicação

Publicado em <https://grade.guaxim.com>. O `Dockerfile` compila o app e o serve com o servidor de [servidor/](servidor/), que também cuida das contas. Ele não tem dependências e precisa de um volume em `/data` (banco SQLite e chave DKIM).

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `APP_ORIGIN` | `https://grade.guaxim.com` | Endereço do app, usado nos links e na checagem de origem |
| `MAIL_DOMAIN` | `guaxim.com` | Domínio do remetente e da assinatura DKIM |
| `MAIL_FROM` | `grade@guaxim.com` | Remetente |
| `DATA_DIR` | `./dados` | Onde ficam o banco e a chave |

### E-mail

A troca de senha é enviada pelo próprio servidor, direto ao destinatário, sem provedor. Para isso:

1. A rede precisa permitir saída pela **porta 25** (o log do servidor diz se está liberada ao iniciar).
2. O DNS do domínio precisa de três registros TXT:
   - `@`: SPF com o IP de saída, por exemplo `v=spf1 ip4:SEU_IP -all`
   - `grade._domainkey`: a chave DKIM, impressa no log ao iniciar
   - `_dmarc`: `v=DMARC1; p=none`
3. O IP deve ter DNS reverso. Sem ele, provedores grandes podem recusar ou marcar como spam.

## Limitações conhecidas

- Não há sincronização entre dispositivos: a conta entra em qualquer um, mas os dados ficam onde foram criados. Use exportar e importar.
- O e-mail de troca de senha depende da rede e do DNS (veja [E-mail](#e-mail)); o endereço não é confirmado no cadastro.
- Gravação e reprodução de áudio ainda não foram testadas com microfone real, nem no Safari e no Firefox.
- O uso em celular foi testado em tela simulada, não em aparelho.

## Segurança

Como reportar uma falha: [SECURITY.md](SECURITY.md).

## Licença

Software proprietário, todos os direitos reservados a Henrique Molinari. Veja [LICENSE](LICENSE). Componentes de terceiros: [docs/LICENCAS_TERCEIROS.md](docs/LICENCAS_TERCEIROS.md).
