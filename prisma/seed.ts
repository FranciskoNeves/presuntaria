import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const suppliers = [
  {
    name: "Dehesa Ibérica",
    slug: "dehesa-iberica",
    email: "dehesa@example.com",
    phone: "+351 200 000 001",
    description: "Produtores de presunto ibérico de bellota e de cebo, com cura lenta e controlo de cada peça.",
    region: "Extremadura, Espanha",
    country: "ES",
    commissionBps: 1500,
  },
  {
    name: "Serrano de Espanha",
    slug: "serrano-de-espanha",
    email: "serrano@example.com",
    phone: "+351 200 000 002",
    description: "Presunto serrano de cura artesanal, selecionado peça a peça diretamente dos produtores espanhóis.",
    region: "Espanha",
    country: "ES",
    commissionBps: 1300,
  },
  {
    name: "Mestre Cortador",
    slug: "mestre-cortador",
    email: "cortador@example.com",
    phone: "+351 200 000 003",
    description: "Cortes e fatiados à faca por mestre cortador, preparados para servir em qualquer ocasião.",
    region: "Lisboa, Portugal",
    country: "PT",
    commissionBps: 1800,
  },
];

const products = [
  {
    slug: "presunto-iberico-bellota",
    name: "Presunto Ibérico de Bellota",
    description: "Uma peça de 100% raça ibérica, alimentada a bolota e curada lentamente. Intenso, elegante e com o equilíbrio perfeito entre gordura infiltrada e sabor.",
    origin: "Guijuelo, Espanha",
    weightGrams: 2100,
    curingMonths: 36,
    priceCents: 24900,
    stock: 8,
    imageUrl: "/images/iberico-bellota.jpg",
    featured: true,
    supplierSlug: "dehesa-iberica",
  },
  {
    slug: "pata-negra-dop-fatiada",
    name: "Pata Negra DOP Fatiada",
    description: "Fatias finas de presunto ibérico cortadas à faca no momento, embaladas em atmosfera protegida para preservar todo o aroma. Pronta a servir.",
    origin: "Huelva, Espanha",
    weightGrams: 1200,
    curingMonths: 30,
    priceCents: 17900,
    stock: 12,
    imageUrl: "/images/pata-negra-fatiada.jpg",
    featured: true,
    supplierSlug: "dehesa-iberica",
  },
  {
    slug: "presunto-serrano-reserva",
    name: "Presunto Serrano Reserva",
    description: "Presunto serrano de cura lenta, com sabor intenso e textura firme. Uma peça inteira pronta a cortar em casa ou a oferecer.",
    origin: "Espanha",
    weightGrams: 2400,
    curingMonths: 16,
    priceCents: 9900,
    stock: 10,
    imageUrl: "/images/serrano-reserva.jpg",
    featured: true,
    supplierSlug: "serrano-de-espanha",
  },
  {
    slug: "presunto-iberico-cebo",
    name: "Presunto Ibérico de Cebo",
    description: "Presunto ibérico de cura prolongada e sabor equilibrado, selecionado diretamente do produtor. Ideal para quem começa a descobrir o ibérico.",
    origin: "Extremadura, Espanha",
    weightGrams: 2200,
    curingMonths: 24,
    priceCents: 11900,
    stock: 15,
    imageUrl: "/images/iberico-cebo.jpg",
    featured: false,
    supplierSlug: "dehesa-iberica",
  },
  {
    slug: "presunto-fatiado-a-faca",
    name: "Presunto Fatiado à Faca",
    description: "Seleção de presuntos ibérico e serrano, fatiada manualmente por um mestre cortador. Enviada em embalagem individual, pronta a servir.",
    origin: "Seleção do produtor",
    weightGrams: 500,
    curingMonths: 24,
    priceCents: 5400,
    stock: 20,
    imageUrl: "/images/fatiado-a-faca.jpg",
    featured: true,
    supplierSlug: "mestre-cortador",
  },
  {
    slug: "caixa-degustacao-presuntaria",
    name: "Caixa Ibérico & Serrano",
    description: "Três seleções de presuntos ibérico e serrano, com pesos e curas diferentes. A forma mais simples de comparar os dois sabores.",
    origin: "Portugal e Espanha",
    weightGrams: 750,
    curingMonths: 24,
    priceCents: 9900,
    stock: 9,
    imageUrl: "/images/caixa-degustacao.jpg",
    featured: false,
    supplierSlug: "mestre-cortador",
  },
];

async function main() {
  await prisma.product.updateMany({
    where: { slug: { in: ["presunto-alentejo-dop", "paleta-iberica-cebo"] } },
    data: { active: false },
  });
  await prisma.supplier.updateMany({
    where: { slug: "alentejo-curado" },
    data: { active: false },
  });

  for (const supplier of suppliers) {
    await prisma.supplier.upsert({
      where: { slug: supplier.slug },
      update: supplier,
      create: supplier,
    });
  }

  for (const product of products) {
    const { supplierSlug, ...data } = product;
    const supplier = await prisma.supplier.findUniqueOrThrow({ where: { slug: supplierSlug } });
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: { ...data, supplierId: supplier.id },
      create: { ...data, supplierId: supplier.id },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
