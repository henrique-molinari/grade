<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logos/logo-grade-branco.png">
    <img src="assets/logos/logo-grade-preto.png" alt="Logo da Grade" width="180">
  </picture>
</p>

<h1 align="center">Grade</h1>

<p align="center">
  <strong>Matérias, tarefas e materiais de estudo em um só lugar, contra a procrastinação e a desorganização.</strong>
</p>

<p align="center">
  <a href="https://grade.guaxim.com"><img alt="Acessar a Grade" src="https://img.shields.io/badge/Acessar%20a%20Grade-grade.guaxim.com-2ea44f?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
</p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React%2019-61DAFB?logo=react&logoColor=black">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white">
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js%2024-5FA04E?logo=nodedotjs&logoColor=white">
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white">
  <img alt="PWA" src="https://img.shields.io/badge/PWA-offline-5A0FC8?logo=pwa&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white">
  <img alt="Licença proprietária" src="https://img.shields.io/badge/licen%C3%A7a-propriet%C3%A1ria-red">
</p>

<p align="center">
  <a href="#início-rápido">Início rápido</a> ·
  <a href="#funcionalidades">Funcionalidades</a> ·
  <a href="#arquitetura">Arquitetura</a> ·
  <a href="#privacidade">Privacidade</a> ·
  <a href="#documentação">Documentação</a> ·
  <a href="#licença">Licença</a>
</p>

---

## Sobre

A **Grade** é um planner de estudos que roda no navegador. Cada matéria ganha uma cor e reúne o quadro de tarefas, os resumos em texto e áudio, o horário da semana e os exercícios. A conta fica no servidor; o conteúdo dos estudos fica no próprio aparelho.

Para conhecer sem se cadastrar, abra o [site](https://grade.guaxim.com) e use o botão **Login teste**, que preenche uma conta com exemplos.

<p align="center">
  <img src="docs/assets/inicio.png" alt="Tela inicial, com os números do estudo, os horários de hoje, os próximos prazos e as matérias" width="820">
</p>

## Funcionalidades

| Área | O que faz |
| --- | --- |
| **Início** | Matérias, tarefas pendentes e atrasadas, horários de hoje e prazos dos próximos 7 dias. |
| **Matérias** | Criar, editar e excluir, com 10 cores. Excluir apaga também o que pertence à matéria. |
| **Kanban** | Etapas que dá para renomear, adicionar, remover e reordenar; lado a lado ou empilhadas; cartão só com o título ou completo; cores próprias; arrastar com o dedo, o mouse ou o teclado. |
| **Planner** | Grade semanal de blocos de estudo, com aviso de horários sobrepostos. |
| **Resumos** | Vários por matéria, com salvamento automático. |
| **Áudios** | Gravar, ouvir, renomear e excluir resumos falados. |
| **Exercícios** | Questões de múltipla escolha criadas por você, com correção e histórico. |
| **Conta** | Cadastro com e-mail e senha e troca de senha por link enviado por e-mail. |
| **Seus dados** | Exportar e importar tudo em um arquivo JSON. |

Há tema claro e escuro, a tela se adapta ao celular e o app pode ser instalado como PWA.

<p align="center">
  <img src="docs/assets/quadro-computador.png" alt="Quadro de tarefas no computador, tema claro" width="620" valign="top">
  <img src="docs/assets/quadro-celular.png" alt="Quadro de tarefas no celular, tema escuro" width="190" valign="top">
</p>

## Início rápido

Pré-requisito: [Node.js](https://nodejs.org) 24.15 ou mais novo. Os comandos abaixo são para o PowerShell.

```powershell
git clone https://github.com/henrique-molinari/grade.git
cd grade
npm ci
npm run build

$env:APP_ORIGIN = "http://localhost:8080"
$env:STATIC_DIR = "dist"
node servidor/src/servidor.ts
```

Abra <http://localhost:8080>. No Linux e no macOS, o último passo é `APP_ORIGIN=http://localhost:8080 STATIC_DIR=dist node servidor/src/servidor.ts`.

### Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Só a interface, com recarga automática. Sem o servidor, não dá para entrar na conta. |
| `npm run build` | Confere os tipos e gera `dist/` |
| `npm run lint` | ESLint, incluindo as regras de camadas, e Prettier |
| `npm run typecheck` | Checagem de tipos do app e do servidor |
| `npm test` | Testes unitários, de componentes e do servidor |
| `npm run e2e` | Testes no navegador, no computador e no celular simulado |

Antes do primeiro `npm run e2e`, baixe o navegador dos testes com `npx playwright install chromium`.

### Instalar no dispositivo

No [site](https://grade.guaxim.com), use a opção **Instalar** do navegador (no iPhone, **Compartilhar → Adicionar à Tela de Início**). Depois da primeira visita, o app abre sem internet.

## Configuração

### Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `APP_ORIGIN` | `https://grade.guaxim.com` | Endereço do app, usado nos links e na checagem de origem |
| `PORT` | `8080` | Porta do servidor |
| `STATIC_DIR` | `./dist` | Pasta do app compilado |
| `DATA_DIR` | `./dados` | Onde ficam o banco e a chave DKIM |
| `MAIL_DOMAIN` | `guaxim.com` | Domínio do remetente e da assinatura DKIM |
| `MAIL_FROM` | `grade@guaxim.com` | Remetente |

### Publicação

O `Dockerfile` compila o app e o serve com o próprio servidor, que não tem dependências. O contêiner usa a porta 8080 e precisa de um volume em `/data`.

### E-mail

O link de troca de senha é enviado pelo próprio servidor, direto ao destinatário, sem provedor. Para isso:

1. A rede precisa permitir saída pela **porta 25**. O log do servidor informa se ela está liberada.
2. O DNS do domínio precisa de três registros TXT:
   - `@`: SPF com o IP de saída, por exemplo `v=spf1 ip4:SEU_IP -all`
   - `grade._domainkey`: a chave DKIM, impressa no log ao iniciar
   - `_dmarc`: `v=DMARC1; p=none`
3. O IP deve ter DNS reverso. Sem ele, provedores grandes podem recusar a mensagem ou marcá-la como spam.

## Arquitetura

```
Navegador (React, PWA) ──► IndexedDB (matérias, tarefas, resumos, áudios, exercícios)
        │
        └── /api ──► Servidor Node ──┬──► SQLite (contas e sessões)
                                     └──► E-mail assinado com DKIM (porta 25)
```

O app segue MVVM, com as fronteiras entre as camadas verificadas pelo lint.

| Pasta | Conteúdo |
| --- | --- |
| `src/models/` | Tipos, validação e regras de negócio |
| `src/repositories/` | Único lugar que acessa o armazenamento (Dexie) |
| `src/viewmodels/` | Hooks com o estado e as ações, sem JSX |
| `src/views/` | Componentes que desenham a tela |
| `servidor/` | Contas, sessões, envio de e-mail e entrega do app |
| `e2e/`, `testes/` | Testes no navegador e testes de estrutura |
| `docs/`, `cerebro/` | Regras de negócio, licenças e notas do projeto |

## Privacidade

- O servidor guarda **só o necessário para a conta**: nome, e-mail, hash da senha (scrypt) e as sessões.
- Matérias, tarefas, resumos, áudios e exercícios **ficam no aparelho**, separados por conta, e não são enviados.
- O microfone só é pedido quando você começa a gravar.
- Os dados no aparelho não são criptografados: o login separa as contas, mas não protege de quem tem acesso ao aparelho.
- **Limpar os dados do site apaga tudo.** Exporte uma cópia de vez em quando na página **Dados**.

## Documentação

[Regras de negócio](docs/regras-de-negocio.md) · [Notas do projeto](cerebro/index.md) · [Licenças de terceiros](docs/LICENCAS_TERCEIROS.md) · [Política de segurança](SECURITY.md)

## Licença

**Licença proprietária. Todos os direitos reservados a Henrique Molinari.** Não é software livre nem de código aberto.

| Você **pode** | Você **não pode** |
| --- | --- |
| Compilar e executar no seu computador, para uso pessoal e não comercial | Copiar o código, ou partes dele, para outro projeto, produto ou serviço |
| Ler o código para conhecer ou avaliar | Modificar, criar obras derivadas, distribuir ou hospedar |
| Citar o projeto, com a autoria | Usar o nome, os logotipos ou a identidade visual |
| Reportar vulnerabilidades de boa-fé | Usar para fins comerciais |

O texto completo está em [LICENSE](LICENSE). Os componentes de terceiros mantêm as próprias licenças: veja [docs/LICENCAS_TERCEIROS.md](docs/LICENCAS_TERCEIROS.md).

## Segurança

Não abra uma issue pública para relatar uma falha. Use a aba **Security** do repositório e clique em **Report a vulnerability**. Detalhes em [SECURITY.md](SECURITY.md).

## Pendências

- O envio de e-mail está indisponível no site publicado, porque a rede do servidor bloqueia a porta 25. A troca de senha por e-mail só funciona com os requisitos da seção [E-mail](#e-mail).
- Não há sincronização entre aparelhos: a conta entra em qualquer um, mas os dados ficam onde foram criados.
- O e-mail não é confirmado no cadastro.
- Gravação e reprodução de áudio não foram testadas com microfone real, nem no Safari e no Firefox.
- O uso no celular foi testado em tela simulada, não em aparelho.
