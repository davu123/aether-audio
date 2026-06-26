import { loadEnvConfig } from "@next/env";
import { PrismaClient, type ProductStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

const password = "Aether@123";

function cover(slug: string) {
  return `/api/media/cover/${slug}`;
}

function demo(slug: string) {
  return `/api/media/demo/${slug}`;
}

async function main() {
  await prisma.adminAuditLog.deleteMany();
  await prisma.payoutRequest.deleteMany();
  await prisma.download.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.review.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.productMedia.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.sellerProfile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.create({
    data: {
      name: "Aether Admin",
      email: "admin@aether.test",
      passwordHash,
      role: "ADMIN"
    }
  });

  const sellers = await Promise.all(
    [
      {
        name: "Mira Nova",
        email: "mira@aether.test",
        brandName: "Nebula Soundworks",
        slug: "nebula-soundworks",
        bio: "Texturas atmosfericas, pads granulados e packs para trilhas futuristas."
      },
      {
        name: "Theo Atlas",
        email: "theo@aether.test",
        brandName: "Atlantis Labs",
        slug: "atlantis-labs",
        bio: "Loops organicos, baixo profundo e ferramentas para house e techno melodic."
      },
      {
        name: "Lia Voss",
        email: "lia@aether.test",
        brandName: "Cyber Velvet",
        slug: "cyber-velvet",
        bio: "Presets agressivos, drums digitais e templates para producao moderna."
      }
    ].map((seller) =>
      prisma.user.create({
        data: {
          name: seller.name,
          email: seller.email,
          passwordHash,
          role: "SELLER",
          sellerProfile: {
            create: {
              brandName: seller.brandName,
              slug: seller.slug,
              bio: seller.bio,
              website: `https://example.com/${seller.slug}`
            }
          }
        }
      })
    )
  );

  const buyer = await prisma.user.create({
    data: {
      name: "Caio Buyer",
      email: "buyer@aether.test",
      passwordHash,
      role: "BUYER"
    }
  });

  const categories = await Promise.all(
    [
      ["Sample Packs", "sample-packs", "Drums, loops e one-shots prontos para producao."],
      ["Presets", "presets", "Bancos de timbres para sintetizadores e efeitos."],
      ["Templates", "templates", "Projetos completos para estudar arranjo e mix."],
      ["Stems", "stems", "Faixas separadas para remix, estudo e performance."]
    ].map(([name, slug, description]) =>
      prisma.category.create({ data: { name, slug, description } })
    )
  );

  const productsInput = [
    ["Nebula Drift", "Cinematic ambient loops with granular shimmer.", "Ambient", 92, "Am", "Ableton Live", "WAV, MIDI", 7900, "Licenca pessoal", ["nebula", "ambient", "pads"], sellers[0].id, categories[0].id, "PUBLISHED"],
    ["Atlantis Pulse", "Deep melodic house construction kit.", "Melodic House", 124, "Fm", "Ableton Live", "WAV, ALS", 11900, "Licenca comercial", ["atlantis", "house", "bass"], sellers[1].id, categories[2].id, "PUBLISHED"],
    ["Luminance Keys", "Warm analog keys and chord progressions.", "Soulful House", 118, "C", "Logic Pro", "WAV, MIDI", 6900, "Licenca pessoal", ["luminance", "keys"], sellers[0].id, categories[1].id, "PUBLISHED"],
    ["Deep Current", "Low-end loops and underwater drum grooves.", "Dub Techno", 128, "Dm", "Bitwig", "WAV", 9900, "Licenca comercial", ["deep", "current", "dub"], sellers[1].id, categories[0].id, "PUBLISHED"],
    ["Velvet Machines", "Polished synthwave presets and drum chains.", "Synthwave", 100, "Em", "FL Studio", "WAV, FST", 8900, "Licenca pessoal", ["velvet", "retro"], sellers[2].id, categories[1].id, "PUBLISHED"],
    ["Cyberpunk Voltage", "Distorted leads, impacts and neon drums.", "Cyberpunk", 140, "Gm", "Ableton Live", "WAV, ADG", 12900, "Licenca comercial", ["cyberpunk", "industrial"], sellers[2].id, categories[0].id, "PUBLISHED"],
    ["Aurora Breaks", "Breakbeat toolkit with bright percussion.", "Breakbeat", 132, "Bb", "Logic Pro", "WAV", 7500, "Licenca pessoal", ["breaks", "drums"], sellers[0].id, categories[0].id, "PUBLISHED"],
    ["Midnight Console", "Mix-ready channel strips and template routing.", "Techno", 130, "F", "Ableton Live", "ALS", 14900, "Licenca comercial", ["template", "mix"], sellers[1].id, categories[2].id, "PUBLISHED"],
    ["Solar Bloom", "Organic plucks and evolving arps.", "Electronica", 110, "D", "Bitwig", "WAV, MIDI", 8300, "Licenca pessoal", ["organic", "arps"], sellers[0].id, categories[3].id, "PUBLISHED"],
    ["Obsidian Rooms", "Dark cinematic rooms and transition stems.", "Cinematic", 88, "Cm", "Pro Tools", "WAV", 10900, "Licenca comercial", ["cinematic", "stems"], sellers[2].id, categories[3].id, "PUBLISHED"],
    ["Crystal Transit", "Garage-flavored percussion and vocal chops.", "UK Garage", 136, "Abm", "FL Studio", "WAV", 7200, "Licenca pessoal", ["garage", "vocal"], sellers[1].id, categories[0].id, "PENDING_REVIEW"],
    ["Prism Engine", "Experimental synth engine template.", "Experimental", 120, "E", "Ableton Live", "ALS, WAV", 13900, "Licenca comercial", ["prism", "engine"], sellers[2].id, categories[2].id, "DRAFT"]
  ] as const;

  const products = [];
  for (const item of productsInput) {
    const [title, shortDescription, genre, bpm, key, daw, format, priceCents, license, tags, sellerId, categoryId, status] = item;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    const product = await prisma.product.create({
      data: {
        title,
        slug,
        shortDescription,
        description: `${shortDescription}\n\nInclui material organizado por BPM, tonalidade e formato para acelerar o fluxo de producao dentro da Aether Audio.`,
        genre,
        bpm,
        key,
        daw,
        format,
        priceCents,
        license,
        tags: [...tags],
        coverUrl: cover(slug),
        demoAudioUrl: demo(slug),
        privateFileKey: `private/products/${slug}.zip`,
        status: status as ProductStatus,
        sellerId,
        categoryId,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
        media: {
          create: [
            { type: "cover", url: cover(slug) },
            { type: "demo", url: demo(slug) },
            { type: "source", url: `private/products/${slug}.zip`, isPrivate: true }
          ]
        }
      }
    });
    products.push(product);
  }

  await prisma.favorite.createMany({
    data: [products[0], products[1], products[5], products[8]].map((product) => ({
      userId: buyer.id,
      productId: product.id
    }))
  });

  const paidProducts = [products[0], products[1], products[3], products[5], products[8]];
  const totalCents = paidProducts.reduce((sum, product) => sum + product.priceCents, 0);
  const order = await prisma.order.create({
    data: {
      userId: buyer.id,
      status: "PAID",
      totalCents,
      idempotencyKey: "seed-paid-order-001",
      paidAt: new Date(),
      items: {
        create: paidProducts.map((product) => ({
          productId: product.id,
          sellerId: product.sellerId,
          titleSnapshot: product.title,
          priceCentsSnapshot: product.priceCents,
          licenseSnapshot: product.license,
          productSlugSnapshot: product.slug,
          coverUrlSnapshot: product.coverUrl
        }))
      },
      payments: {
        create: {
          provider: "DEMO",
          status: "APPROVED",
          amountCents: totalCents,
          idempotencyKey: "seed-paid-order-001",
          metadata: { mode: "demo", seed: true }
        }
      }
    },
    include: { items: true }
  });

  await prisma.download.createMany({
    data: order.items.slice(0, 3).map((item) => ({
      userId: buyer.id,
      orderId: order.id,
      productId: item.productId,
      ipAddress: "127.0.0.1"
    }))
  });

  await prisma.review.createMany({
    data: [
      { userId: buyer.id, productId: products[0].id, rating: 5, comment: "Texturas lindas e muito bem organizadas." },
      { userId: buyer.id, productId: products[1].id, rating: 5, comment: "Template excelente para entender arranjo e automacoes." },
      { userId: buyer.id, productId: products[3].id, rating: 4, comment: "Baixos fortes e loops uteis para dub techno." },
      { userId: buyer.id, productId: products[5].id, rating: 5, comment: "Impactos agressivos e prontos para mix." }
    ]
  });

  await prisma.cart.create({
    data: {
      userId: buyer.id,
      items: {
        create: [{ productId: products[2].id }, { productId: products[4].id }]
      }
    }
  });

  await prisma.payoutRequest.create({
    data: {
      sellerId: sellers[0].id,
      amountCents: 5000,
      note: "Saque inicial de demonstracao."
    }
  });

  await prisma.adminAuditLog.createMany({
    data: [
      { actorId: admin.id, action: "PRODUCT_APPROVED", targetId: products[0].id, metadata: { seed: true } },
      { actorId: admin.id, action: "PRODUCT_APPROVED", targetId: products[1].id, metadata: { seed: true } },
      { actorId: admin.id, action: "CATEGORY_CREATED", targetId: categories[0].id, metadata: { seed: true } }
    ]
  });

  console.log("Seed concluido");
  console.log("Contas: admin@aether.test, mira@aether.test, theo@aether.test, lia@aether.test, buyer@aether.test");
  console.log(`Senha: ${password}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
