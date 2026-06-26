# Aether Audio

Marketplace MVP de produtos digitais para producao musical, construido com Next.js, TypeScript, Tailwind, Prisma e PostgreSQL.

## Funcionalidades

- Home com hero, busca, categorias, destaques, vendedores e produtos em alta.
- Catalogo `/discover` com busca, paginacao e filtros por categoria, genero, BPM, tonalidade, DAW, licenca e preco.
- Produto com capa, vendedor, preco, descricoes, tags, especificacoes, licenca, avaliacoes e player de audio.
- Cadastro, login, logout, perfis de comprador, vendedor e administrador, favoritos e rotas protegidas.
- Carrinho para visitante em armazenamento local e carrinho persistido para usuario autenticado.
- Checkout demo idempotente com pedido pago automaticamente.
- Biblioteca do comprador com filtros, historico de pedidos e download protegido.
- Dashboard do vendedor com vendas, receita, pedidos recentes, produtos publicados, mais vendidos, avaliacoes, saldo, grafico e solicitacao de saque.
- Painel admin para aprovar, rejeitar com justificativa, arquivar produtos, criar, editar e excluir categorias vazias, bloquear usuarios, consultar pedidos, ver indicadores e auditoria.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma
- Autenticacao por cookie HTTP-only assinado
- Vitest para regras de dominio

## Instalar e configurar

1. Instale dependencias:

```bash
npm install
```

2. Copie `.env.example` para `.env`:

```bash
copy .env.example .env
```

No macOS/Linux, use `cp .env.example .env`.

3. Confira se o `.env` tem a mesma URL do PostgreSQL local definido em `docker-compose.yml`:

```env
DATABASE_URL="postgresql://aether:aether@localhost:5432/aether_audio?schema=public"
```

O arquivo `.env` e privado e ja esta no `.gitignore`; mantenha apenas `.env.example` versionado.

4. Suba o PostgreSQL local:

```bash
docker compose up -d
```

No Windows, abra o Docker Desktop antes se o comando indicar que o daemon do Docker nao esta rodando.

5. Gere o Prisma Client, rode as migrations e alimente dados iniciais:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

6. Inicie o app:

```bash
npm run dev
```

O app abre em `http://localhost:3000`.

## Contas de teste

Todas usam a senha `Aether@123`.

- Admin: `admin@aether.test`
- Vendedor 1: `mira@aether.test`
- Vendedor 2: `theo@aether.test`
- Vendedor 3: `lia@aether.test`
- Comprador: `buyer@aether.test`

## Fluxo principal

1. Entre como vendedor e crie um produto em `/seller/products/new`.
2. Salve como rascunho ou envie para analise.
3. Entre como admin em `/admin`.
4. Aprove ou rejeite o produto informando justificativa.
5. Entre como comprador, abra `/discover`, ouca a demo na pagina do produto e adicione ao carrinho.
6. Acesse `/cart`, confirme em `/checkout` e conclua o pagamento demo.
7. O pedido fica `PAID`, o pagamento fica `APPROVED` e os itens aparecem em `/library`.
8. O botao de download chama `/api/downloads/[productId]`, valida compra paga no servidor e registra cada download.
9. O vendedor ve vendas, receita, saldo e produtos mais vendidos em `/seller`.

## Validacao

Com dependencias instaladas:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Arquivos privados

Capas e demonstracoes usam URLs publicas. O arquivo completo do produto fica salvo como `privateFileKey` no banco e nao recebe URL publica permanente. O MVP entrega um arquivo demonstrativo somente depois da validacao de compra paga e registra a tentativa em `Download`.

## Limitacoes desta etapa

- Pagamento e provedor sao demonstrativos.
- Nao ha checkout real, impostos, split de pagamento, antifraude ou armazenamento real de arquivos privados.
- O download protegido simula a entrega do arquivo privado com um arquivo gerado no servidor.
- Categorias com produtos vinculados nao podem ser excluidas pelo admin para preservar o catalogo.
