import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const suppliers = [
  {
    name: "Dehesa Ibérica",
    slug: "dehesa-iberica",
    email: "dehesa@example.com",
    phone: "+351 200 000 001",
    description: "Produtores de presunto ibérico de bellota, com cura lenta e controlo de cada peça.",
    region: "Extremadura, Espanha",
    country: "ES",
    commissionBps: 1500,
  },
  {
    name: "Alentejo Curado",
    slug: "alentejo-curado",
    email: "alentejo@example.com",
    phone: "+351 200 000 002",
    description: "Presunto alentejano de produção artesanal, curado ao ar e selecionado peça a peça.",
    region: "Alentejo, Portugal",
    country: "PT",
    commissionBps: 1200,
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
    origin: "Extremadura, Espanha",
    weightGrams: 2100,
    curingMonths: 36,
    priceCents: 24900,
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=85",
    featured: true,
    supplierSlug: "dehesa-iberica",
  },
  {
    slug: "pata-negra-dop-fatiada",
    name: "Pata Negra DOP Fatiada",
    description: "Fatias finas cortadas à faca no momento, embaladas em atmosfera protegida para preservar todo o aroma. Pronta a servir.",
    origin: "Huelva, Espanha",
    weightGrams: 1200,
    curingMonths: 30,
    priceCents: 17900,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=1400&q=85",
    featured: true,
    supplierSlug: "dehesa-iberica",
  },
  {
    slug: "presunto-alentejo-dop",
    name: "Presunto do Alentejo DOP",
    description: "Presunto português de cura lenta, com sabor suave e textura firme. Uma escolha clássica para tábuas de petiscos e ocasiões especiais.",
    origin: "Alentejo, Portugal",
    weightGrams: 2400,
    curingMonths: 18,
    priceCents: 12900,
    stock: 10,
    imageUrl: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=1400&q=85",
    featured: true,
    supplierSlug: "alentejo-curado",
  },
  {
    slug: "paleta-iberica-cebo",
    name: "Paleta Ibérica de Cebo",
    description: "Sabor ibérico numa peça mais pequena, ideal para consumir em casa. Cura de 18 meses e corte opcional à faca.",
    origin: "Extremadura, Espanha",
    weightGrams: 1600,
    curingMonths: 18,
    priceCents: 8900,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=1400&q=85",
    featured: false,
    supplierSlug: "dehesa-iberica",
  },
  {
    slug: "presunto-fatiado-a-faca",
    name: "Presunto Fatiado à Faca",
    description: "Seleção de presunto curado, fatiado manualmente por um mestre cortador. Enviado em embalagem individual, pronto a servir.",
    origin: "Seleção do produtor",
    weightGrams: 500,
    curingMonths: 24,
    priceCents: 5400,
    stock: 20,
    imageUrl: "https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?auto=format&fit=crop&w=1400&q=85",
    featured: true,
    supplierSlug: "mestre-cortador",
  },
  {
    slug: "caixa-degustacao-presuntaria",
    name: "Caixa de Degustação Presuntaria",
    description: "Três seleções de presuntos portugueses e ibéricos, com pesos e curas diferentes. A forma mais simples de descobrir novos sabores.",
    origin: "Portugal e Espanha",
    weightGrams: 750,
    curingMonths: 24,
    priceCents: 9900,
    stock: 9,
    imageUrl: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=85",
    featured: false,
    supplierSlug: "alentejo-curado",
  },
];

async function main() {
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
