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

---

## Instalação

Clone o repositório:

```bash
git clone <url-do-repositorio>
```

Acesse a pasta do projeto:

```bash
cd <nome-do-projeto>
```

Instale as dependências:

```bash
npm install
```

Gere o Prisma Client:

```bash
npx prisma generate
```

Execute as migrations:

```bash
npx prisma migrate dev
```

Execute a seed:

```bash
npm run db:seed
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse no navegador:

```bash
http://localhost:3000
```

---

## Scripts úteis

```bash
npm run dev
```

Executa a aplicação em modo desenvolvimento.

```bash
npm run build
```

Gera a versão de produção.

```bash
npm run lint
```

Executa a verificação de lint.

```bash
npm run typecheck
```

Executa a verificação de tipos TypeScript.

```bash
npx prisma generate
```

Gera o Prisma Client.

```bash
npx prisma migrate dev
```

Executa as migrations em ambiente de desenvolvimento.

```bash
npm run db:seed
```

Popula o banco com dados iniciais.

---

## Dados iniciais

A seed cria dados fictícios para testar o sistema, incluindo:

* administrador;
* vendedores;
* comprador;
* categorias;
* produtos;
* avaliações;
* favoritos;
* pedidos;
* pagamentos;
* downloads.

Produtos de exemplo:

* Nebula;
* Atlantis;
* Luminance;
* Deep Current;
* Velvet;
* Cyberpunk.

---

## Contas de demonstração

Use as contas criadas pela seed para testar os fluxos do sistema.

### Administrador

```txt
E-mail: admin@aetheraudio.com
Senha: password123
```

### Vendedor

```txt
E-mail: seller@aetheraudio.com
Senha: password123
```

### Comprador

```txt
E-mail: buyer@aetheraudio.com
Senha: password123
```

> Caso as credenciais estejam diferentes na seed do projeto, consulte o arquivo `prisma/seed.ts`.

---

## Fluxo de teste manual

### Testar compra

1. Acesse o catálogo.
2. Abra um produto publicado.
3. Ouça a demonstração em áudio.
4. Adicione o produto ao carrinho.
5. Acesse o checkout.
6. Finalize a compra em modo demonstração.
7. Verifique se o produto aparece na biblioteca.
8. Faça o download do produto adquirido.

### Testar vendedor

1. Faça login como vendedor.
2. Acesse o dashboard.
3. Cadastre um novo produto.
4. Envie o produto para análise.
5. Verifique se ele fica pendente de aprovação.

### Testar administrador

1. Faça login como administrador.
2. Acesse o painel administrativo.
3. Abra a lista de produtos pendentes.
4. Aprove ou rejeite um produto.
5. Verifique se o produto aprovado aparece no catálogo.

---

## Regras de negócio

* Produtos precisam ser aprovados antes de aparecerem publicamente.
* Arquivos pagos não devem possuir URL pública permanente.
* O download só é liberado para pedidos pagos.
* O comprador não pode comprar produto próprio.
* Apenas compradores que adquiriram o produto podem avaliá-lo.
* Cada comprador pode avaliar um produto apenas uma vez.
* Preços são armazenados em centavos no banco de dados.
* O item do pedido preserva título, preço e licença do momento da compra.

---

## Segurança

O projeto considera medidas como:

* autenticação de usuários;
* hash seguro de senha;
* validação de dados;
* controle de acesso por perfil;
* proteção de rotas;
* upload controlado;
* arquivos privados para produtos pagos;
* download autorizado no servidor;
* tratamento seguro de erros;
* ausência de credenciais reais no repositório.

---

## Status do projeto

Este projeto está em fase de MVP.

Funcionalidades principais já previstas:

* catálogo;
* página de produto;
* player de áudio;
* carrinho;
* checkout demo;
* biblioteca;
* dashboard do vendedor;
* painel administrativo.

Melhorias futuras podem incluir:

* integração real com Mercado Pago;
* sistema completo de saque;
* cupons de desconto;
* assinatura premium;
* rankings de vendedores;
* mensagens entre comprador e vendedor;
* recomendações personalizadas;
* sistema avançado de denúncias;
* integração com armazenamento S3 ou Cloudflare R2.

---

## Licença

Este projeto foi desenvolvido para fins de estudo, portfólio e validação de produto.

Defina uma licença antes de utilizar em produção.

---

## Autor

Desenvolvido por **Davi Oliveira Maia**, idealizado por **Heitor Menezes Sales Brito**

