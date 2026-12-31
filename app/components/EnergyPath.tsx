import Link from "next/link";
import EnergyScene from "./EnergyScene";

// Percurso da energia com as frentes da Rucad em cada etapa.
const stations = [
  { name: "Geração", body: "Usinas e sistemas fotovoltaicos, do dimensionamento à conexão.", href: "/servicos/ufv-fotovoltaica" },
  { name: "Rede", body: "Redes de baixa e média tensão, urbanas, rurais e de loteamentos.", href: "/servicos/construcao-manutencao-redes" },
  { name: "Subestação", body: "Ensaios, comissionamento e laudos para energizar com segurança.", href: "/servicos/ensaios-comissionamento-laudos" },
  { name: "Consumo", body: "Projeto elétrico e SPDA para indústrias, obras e propriedades rurais.", href: "/servicos/projetos-eletricos-spda" },
  { name: "Recarga", body: "Eletropostos para condomínios e empresas, de carros a caminhões.", href: "/servicos/eletropostos-recarga-veiculos-eletricos" },
];

export default function EnergyPath() {
  return (
    <section className="energy" data-energy>
      <div className="wrap energy__head">
        <h2 className="section__title reveal">Um parceiro para toda a demanda elétrica.</h2>
        <p className="section__lead reveal">
          Da rede da fazenda à subestação da indústria, do loteamento ao laudo que libera a fiscalização. Você resolve tudo com uma
          empresa só, sem gerenciar vários fornecedores e sem correr atrás da concessionária. A gente cuida do projeto, da execução e
          da documentação.
        </p>
      </div>
      <EnergyScene mode="scroll" />
      <ul className="wrap energy__stations">
        {stations.map((s) => (
          <li key={s.name}>
            <Link href={s.href} className="energy__station">
              <strong>{s.name}</strong>
              <span>{s.body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
