# Aether Audio

**Aether Audio** é um marketplace digital para produtos de produção musical, desenvolvido para conectar produtores, beatmakers, sound designers e artistas a compradores interessados em sample packs, drum kits, loops, presets, arquivos MIDI, efeitos sonoros e outros recursos digitais.

A plataforma permite que vendedores publiquem seus próprios produtos, enquanto compradores podem navegar pelo catálogo, ouvir demonstrações em áudio, favoritar produtos, adicionar itens ao carrinho, finalizar compras em modo demonstração e acessar os arquivos adquiridos em uma biblioteca pessoal com download protegido.

---

## Visão geral

O projeto foi criado com foco em uma experiência moderna, visual premium e funcionalidade real de marketplace. A proposta é oferecer um ambiente especializado para comercialização de recursos digitais voltados à produção musical, com suporte a múltiplos vendedores, sistema de aprovação de produtos e painel de gestão.

---

## Funcionalidades

### Área pública

* Página inicial com produtos em destaque.
* Catálogo de produtos.
* Busca e filtros por categoria, gênero, BPM, tonalidade, DAW, licença e preço.
* Página detalhada de produto.
* Player de demonstração em áudio.
* Página pública de vendedor.
* Produtos relacionados.
* Avaliações de produtos.

### Conta do comprador

* Cadastro e login.
* Favoritos.
* Carrinho de compras.
* Checkout em modo demonstração.
* Histórico de pedidos.
* Biblioteca de produtos adquiridos.
* Download protegido para produtos comprados.
* Avaliação de produtos adquiridos.

### Área do vendedor

* Perfil público de vendedor.
* Dashboard com indicadores.
* Cadastro de produtos.
* Edição de produtos próprios.
* Upload de capa, áudio de demonstração e arquivo do produto.
* Controle de status do produto.
* Consulta de pedidos.
* Visualização de receita e vendas.
* Solicitação de saque registrada no sistema.

### Área administrativa

* Aprovação e rejeição de produtos.
* Gerenciamento de usuários.
* Gerenciamento de categorias.
* Consulta de pedidos.
* Visualização de indicadores.
* Registro de ações administrativas.

---

## Fluxo principal do MVP

1. O vendedor cria ou edita um produto.
2. O produto é enviado para análise.
3. O administrador aprova o produto.
4. O comprador encontra o produto no catálogo.
5. O comprador ouve a demonstração em áudio.
6. O comprador adiciona o produto ao carrinho.
7. O checkout é concluído em modo demonstração.
8. O pedido é marcado como pago.
9. O produto aparece na biblioteca do comprador.
10. O download é liberado de forma protegida.

---

## Tecnologias utilizadas

* **Next.js**
* **React**
* **TypeScript**
* **Tailwind CSS**
* **Prisma ORM**
* **PostgreSQL**
* **Auth.js / autenticação segura**
* **Zod**
* **Docker Compose**
* **Lucide React**

---

## Estrutura geral

```bash
src/
├── app/
│   ├── page.tsx
│   ├── discover/
│   ├── products/
│   ├── cart/
│   ├── checkout/
│   ├── library/
│   ├── seller/
│   └── admin/
├── components/
├── lib/
├── actions/
├── styles/
└── types/

prisma/
├── schema.prisma
└── seed.ts
```

---

## Pré-requisitos

Antes de iniciar, tenha instalado:

* Node.js
* npm
* PostgreSQL ou Docker
* Git

---

## Configuração do ambiente

Crie um arquivo `.env` na raiz do projeto com base no `.env.example`.

Exemplo:

```env
DATABASE_URL="postgresql://aether:aether@localhost:5432/aether_audio?schema=public"

AUTH_SECRET="aether-audio-local-development-secret-32-chars"

NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## Banco de dados com Docker

Caso utilize Docker, o projeto pode ser executado com PostgreSQL local.

Exemplo de `docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:16
    container_name: aether_audio_postgres
    restart: always
    environment:
      POSTGRES_USER: aether
      POSTGRES_PASSWORD: aether
      POSTGRES_DB: aether_audio
    ports:
      - "5432:5432"
    volumes:
      - aether_audio_data:/var/lib/postgresql/data

volumes:
  aether_audio_data:
```

Suba o banco:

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
