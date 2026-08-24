# petstore-2

> Boilerplate de um projeto genérico em Node.js com TypeScript,
> AtlanJS, Docker e MySQL.

## Status

- Versão: `1.0.0`
- Status: Em desenvolvimento
- Licença: MIT

## Descrição

Projeto base para aplicações Node.js/TypeScript com arquitetura
modular, integração com MySQL, execução local via Docker e suíte de
testes com Vitest.

## About

Este projeto serve como base genérica para uma aplicação backend em
TypeScript, com foco em:

- organização por módulos
- integração com MySQL
- testes unitários e e2e
- execução local com Docker
- padronização de commits com commitlint

## Why?

Use este projeto se você precisa de uma base pronta para começar
aplicações backend sem repetir setup inicial.

Ele é útil quando você quer:

- subir um backend rapidamente
- manter uma estrutura previsível
- testar a aplicação com consistência
- usar Docker para dependências locais

## Pré-requisitos

- Node.js `22.22.x`
- NPM `10.9.x`
- Docker e Docker Compose
- Make

## Get Started

1. Copie o arquivo `.env.example` para `.env`.
2. Garanta que o Docker esteja ativo.
3. Crie a rede local e suba os containers.
4. Execute a aplicação e os testes conforme necessário.

### Docker

Use o `make` para criar a rede, subir a stack e acompanhar os logs.

## Como Rodar a Aplicação

### Local

```bash
npm ci
npm run start:local
```

### Com Docker

```bash
make set up logs
```

## Como Rodar os Testes

```bash
npm run test:unit
npm run test:e2e
```

## Database

- Engine: MySQL 8.0
- Host local: `mysql.docker`
- Porta: `3306`
- Banco padrão: `atlantjs`

As configurações ficam em `.env` e a inicialização local é feita via
Docker Compose.

## Solução de Problemas

- Se o MySQL não responder, valide se o arquivo `.env` existe e contém
  as credenciais corretas.
- Se um teste falhar por dependência de banco, recrie o ambiente local
  com `make down` e `make set up`.
- Se os commits forem recusados, revise a mensagem para seguir o
  padrão com emoji definido pelo commitlint.

## Licença

Distribuído sob a licença MIT. Consulte o arquivo de licença do
repositório, se disponível.
