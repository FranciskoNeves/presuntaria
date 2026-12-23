import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Créditos de imagem",
  description: "Autores, fontes e licenças das fotografias usadas na Presuntaria.",
};

const credits = [
  {
    file: "/images/hero-iberico.jpg",
    name: "Presuntos ibéricos em exposição",
    author: "Anatolii Maks",
    source: "https://www.pexels.com/photo/authentic-jamon-iberico-hangs-in-spanish-market-40616907/",
    license: "Licença Pexels",
    licenseUrl: "https://www.pexels.com/license/",
  },
  {
    file: "/images/iberico-cebo.jpg",
    name: "Presuntos ibéricos curados",
    author: "Anatolii Maks",
    source: "https://www.pexels.com/photo/delicious-jamon-iberico-cured-ham-display-37328770/",
    license: "Licença Pexels",
    licenseUrl: "https://www.pexels.com/license/",
  },
  {
    file: "/images/caixa-degustacao.jpg",
    name: "Serrano fatiado com tostas",
    author: "Gonzalo Mendiola",
    source: "https://www.pexels.com/photo/24706530/",
    license: "Licença Pexels",
    licenseUrl: "https://www.pexels.com/license/",
  },
  {
    file: "/images/iberico-bellota.jpg",
    name: "Presunto de Guijuelo num jamonero",
    author: "SIMONMARTIN",
    source: "https://commons.wikimedia.org/wiki/File:SIM%C3%93N_MART%C3%8DN_GUIJUELO.JPG",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    file: "/images/pata-negra-fatiada.jpg",
    name: "Jamón ibérico fatiado com pão e bebida",
    author: "Elena.laps",
    source: "https://commons.wikimedia.org/wiki/File:Jam%C3%B3n_ib%C3%A9rico_tapa.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    file: "/images/serrano-reserva.jpg",
    name: "Presuntos serranos inteiros",
    author: "Jardoz",
    source: "https://commons.wikimedia.org/wiki/File:Jamon_Serrano.jpg",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  {
    file: "/images/fatiado-a-faca.jpg",
    name: "Corte de presunto à faca",
    author: "Juancarlos Casas Gutierrez",
    source: "https://commons.wikimedia.org/wiki/File:Despa%C3%B1a_jamon_carving.jpg",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
];

export default function ImageCreditsPage() {
  return (
    <div className="container-shell max-w-6xl py-14 sm:py-20">
      <p className="eyebrow">Transparência</p>
      <h1 className="display-title mt-4 text-5xl sm:text-6xl">Créditos de imagem.</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-ink/70">
        As fotografias de demonstração são de Pexels e Wikimedia Commons. Foram redimensionadas ou comprimidas para apresentação na web, sem alteração do conteúdo. Os produtos e produtores apresentados são fictícios.
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {credits.map((credit) => (
          <article key={credit.file} className="overflow-hidden rounded-2xl border border-ink/10 bg-paper">
            <div className="relative aspect-[4/3] bg-wine/10">
              <Image src={credit.file} alt={credit.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
            </div>
            <div className="p-5">
              <h2 className="font-display text-xl">{credit.name}</h2>
              <p className="mt-2 text-sm text-ink/70">Fotografia: <strong>{credit.author}</strong></p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold">
                <a href={credit.source} target="_blank" rel="noreferrer" className="text-wine-dark hover:underline">Ver original</a>
                <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="text-wine-dark hover:underline">{credit.license}</a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
