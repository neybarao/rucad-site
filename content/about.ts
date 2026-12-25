import { site } from "./site-data";

// Textos da página Sobre, usados na página e na cópia em Markdown.
export const about = {
  intro: `A Rucad Engenharia é uma empresa de engenharia elétrica sediada em ${site.addressLocality} (${site.addressRegion}).`,
  scope:
    "A empresa atua em todo o ciclo da instalação elétrica: projeto e SPDA, construção e manutenção de redes e subestações, usinas fotovoltaicas, eficiência energética, ensaios, comissionamento e laudos técnicos. Uma única contratada responde pela demanda, do levantamento à documentação final.",
  steps: [
    { title: "Levantamento", body: "Visita técnica ao local para entender a demanda, as cargas e as condições de execução." },
    { title: "Proposta", body: "Escopo, prazo e responsável técnico definidos por escrito antes do início." },
    { title: "Execução", body: "Equipe e equipamentos próprios, com acompanhamento do engenheiro responsável." },
    { title: "Entrega", body: "ART, laudos, relatórios de ensaio e regularização junto à distribuidora, conforme o escopo." },
  ],
  commitments: [
    { title: "Responsabilidade técnica", body: "Todo serviço técnico tem engenheiro responsável identificado e ART registrada no CREA." },
    { title: "Prazo definido", body: "O cronograma é parte da proposta e acompanha a obra do levantamento à entrega." },
    { title: "Estrutura própria", body: "Equipe e equipamentos próprios reduzem a dependência de terceiros durante a execução." },
    { title: "Documentação completa", body: "A entrega inclui os documentos que distribuidora, fiscalização e seguradora pedem." },
  ],
};
