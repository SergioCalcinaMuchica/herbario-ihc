// Tarea 3 del análisis de tareas: identificar la planta.
// 3.1 observar sus rasgos, 3.2 revisar la etiqueta, 3.3 comparar con la planta real
// y 3.4 decidir el nombre.
import type { Brief, Candidate, PetSafety, PlantArt } from "../types";

type Hoja = "agujeros" | "gruesas" | "largas" | "corazon";
type Crece = "cuelga" | "derecha" | "roseta";

export interface PlantaId {
  id: string;
  name: string;
  /** Con artículo, para las frases: «una monstera», «un potos». */
  una: string;
  scientific: string;
  art: PlantArt;
  color: string;
  hoja: Hoja;
  crece: Crece;
  flores: boolean;
  /** Lo que el usuario compara con su planta, fila por fila. */
  rasgos: { hojas: string; borde: string; tallo: string; forma: string };
  /** Un rasgo que solo tiene ella, para confirmarlo. */
  confirma: string;
  light: string;
  water: string;
  size: string;
  pets: PetSafety;
}

export const PLANTAS_ID: PlantaId[] = [
  {
    id: "id-monstera", name: "Monstera", una: "una monstera", scientific: "Monstera deliciosa", art: "stems", color: "#3f6b3a",
    hoja: "agujeros", crece: "cuelga", flores: false,
    rasgos: { hojas: "Grandes, con agujeros y cortes", borde: "Los cortes llegan al borde", tallo: "Grueso, con raíces al aire", forma: "Trepa si tiene un palo" },
    confirma: "mira si los cortes llegan hasta el borde de la hoja y si del tallo salen raíces gruesas al aire",
    light: "Mucha, sin sol directo", water: "Cada 7-10 días", size: "1-2 m", pets: "toxica",
  },
  {
    id: "id-adansonii", name: "Monstera adansonii", una: "una monstera adansonii", scientific: "Monstera adansonii", art: "trailing", color: "#4f7a3f",
    hoja: "agujeros", crece: "cuelga", flores: false,
    rasgos: { hojas: "Medianas, con agujeros ovalados", borde: "Liso, los agujeros no llegan", tallo: "Delgado y largo", forma: "Cuelga o trepa" },
    confirma: "mira si los agujeros quedan dentro de la hoja, sin llegar al borde",
    light: "Indirecta", water: "Cada 7 días", size: "Colgante", pets: "toxica",
  },
  {
    id: "id-selloum", name: "Filodendro selloum", una: "un filodendro selloum", scientific: "Thaumatophyllum bipinnatifidum", art: "upright", color: "#4a6b3c",
    hoja: "agujeros", crece: "derecha", flores: false,
    rasgos: { hojas: "Muy grandes, recortadas en dedos", borde: "Muy recortado, sin agujeros", tallo: "Tronco corto con marcas", forma: "Crece hacia los lados" },
    confirma: "mira si la hoja está recortada en dedos pero no tiene agujeros en el centro",
    light: "Mucha, sin sol fuerte", water: "Cada 7 días", size: "1-1,5 m", pets: "toxica",
  },
  {
    id: "id-potos", name: "Potos", una: "un potos", scientific: "Epipremnum aureum", art: "trailing", color: "#5b8248",
    hoja: "corazon", crece: "cuelga", flores: false,
    rasgos: { hojas: "De corazón, gruesas, con manchas", borde: "Liso", tallo: "Largo, con nudos marcados", forma: "Cuelga o trepa" },
    confirma: "mira si las hojas son gruesas y brillantes, con manchas amarillas o blancas",
    light: "Indirecta o poca", water: "Cada 7-10 días", size: "Colgante", pets: "toxica",
  },
  {
    id: "id-filodendro", name: "Filodendro de hoja de corazón", una: "un filodendro de hoja de corazón", scientific: "Philodendron hederaceum", art: "trailing", color: "#4d7042",
    hoja: "corazon", crece: "cuelga", flores: false,
    rasgos: { hojas: "De corazón, finas, de un solo verde", borde: "Liso", tallo: "Delgado; cada hoja sale de una vaina", forma: "Cuelga o trepa" },
    confirma: "mira si cada hoja nueva sale envuelta en una vaina que después se seca",
    light: "Indirecta", water: "Cada 7-10 días", size: "Colgante", pets: "toxica",
  },
  {
    id: "id-anturio", name: "Anturio", una: "un anturio", scientific: "Anthurium andraeanum", art: "orchid", color: "#4f7a5a",
    hoja: "corazon", crece: "derecha", flores: true,
    rasgos: { hojas: "De corazón, verde oscuro brillante", borde: "Liso", tallo: "Corto, las hojas salen de la base", forma: "Derecha, con flores rojas" },
    confirma: "mira si tiene una flor roja que parece de cera, con una espiga amarilla al centro",
    light: "Indirecta", water: "Cada 5-7 días", size: "40-60 cm", pets: "toxica",
  },
  {
    id: "id-espatifilo", name: "Espatifilo", una: "un espatifilo", scientific: "Spathiphyllum wallisii", art: "upright", color: "#46704a",
    hoja: "largas", crece: "derecha", flores: true,
    rasgos: { hojas: "Largas, en punta y brillantes", borde: "Liso y algo ondulado", tallo: "No tiene, salen de la tierra", forma: "Mata con flores blancas" },
    confirma: "mira si tiene flores blancas, como una hoja que envuelve una espiga",
    light: "Indirecta o poca", water: "Cada 5-7 días", size: "40-70 cm", pets: "toxica",
  },
  {
    id: "id-sansevieria", name: "Sansevieria", una: "una sansevieria", scientific: "Dracaena trifasciata", art: "upright", color: "#4a6b48",
    hoja: "largas", crece: "derecha", flores: false,
    rasgos: { hojas: "Largas, duras, con franjas", borde: "Liso, a veces amarillo", tallo: "No tiene, salen de la tierra", forma: "Derecha" },
    confirma: "toca una hoja: si es dura como cuero y tiene franjas de lado a lado, es ella",
    light: "Poca o indirecta", water: "Cada 15-20 días", size: "40-90 cm", pets: "toxica",
  },
  {
    id: "id-cinta", name: "Cinta", una: "una cinta", scientific: "Chlorophytum comosum", art: "trailing", color: "#6d8c54",
    hoja: "largas", crece: "cuelga", flores: false,
    rasgos: { hojas: "Largas, blandas, con franja blanca", borde: "Liso", tallo: "Tallos largos con plantitas", forma: "Mata que cuelga" },
    confirma: "mira si le salen tallos largos con plantitas nuevas colgando",
    light: "Indirecta", water: "Cada 7 días", size: "25-45 cm", pets: "segura",
  },
  {
    id: "id-jade", name: "Árbol de jade", una: "un árbol de jade", scientific: "Crassula ovata", art: "stems", color: "#5f7d52",
    hoja: "gruesas", crece: "derecha", flores: false,
    rasgos: { hojas: "Gruesas, ovaladas, de a pares", borde: "Liso, a veces rojizo", tallo: "Grueso, como un tronquito", forma: "Como un arbolito" },
    confirma: "mira si tiene un tronquito grueso y las hojas salen de a pares",
    light: "Mucha, algo de sol", water: "Cada 15 días", size: "30-80 cm", pets: "toxica",
  },
  {
    id: "id-echeveria", name: "Echeveria", una: "una echeveria", scientific: "Echeveria elegans", art: "rosette", color: "#6b8e6b",
    hoja: "gruesas", crece: "roseta", flores: false,
    rasgos: { hojas: "Gruesas, lisas, verde azulado", borde: "Liso", tallo: "Casi no tiene", forma: "Rosa baja" },
    confirma: "mira si todas las hojas salen del centro, como los pétalos de una rosa",
    light: "Mucha, con sol suave", water: "Cada 15-20 días", size: "10-20 cm", pets: "segura",
  },
  {
    id: "id-aloe", name: "Aloe", una: "un aloe", scientific: "Aloe vera", art: "rosette", color: "#5f8f63",
    hoja: "gruesas", crece: "roseta", flores: false,
    rasgos: { hojas: "Gruesas, en punta, verde grisáceo", borde: "Con dientecitos", tallo: "No se ve", forma: "Rosa de hojas largas" },
    confirma: "mira si el borde de las hojas tiene dientecitos y si al romper una sale un gel transparente",
    light: "Sol directo", water: "Cada 15-20 días", size: "30-60 cm", pets: "toxica",
  },
  {
    id: "id-violeta", name: "Violeta africana", una: "una violeta africana", scientific: "Saintpaulia ionantha", art: "rosette", color: "#5f7d4f",
    hoja: "gruesas", crece: "roseta", flores: true,
    rasgos: { hojas: "Redondas y peludas", borde: "Liso", tallo: "Casi no tiene", forma: "Rosa baja con flores" },
    confirma: "toca una hoja: si es suave y peluda como terciopelo, es ella",
    light: "Indirecta", water: "Cada 4-6 días", size: "15-20 cm", pets: "segura",
  },
  {
    id: "id-orquidea", name: "Orquídea", una: "una orquídea", scientific: "Phalaenopsis", art: "orchid", color: "#557a4c",
    hoja: "gruesas", crece: "derecha", flores: true,
    rasgos: { hojas: "Anchas y gruesas, de a dos o tres", borde: "Liso", tallo: "Vara larga con flores", forma: "Baja, con raíces fuera" },
    confirma: "mira si tiene raíces gruesas y plateadas que salen de la maceta",
    light: "Indirecta", water: "Cada 7-10 días", size: "40-60 cm", pets: "segura",
  },
  {
    id: "id-peperomia", name: "Peperomia", una: "una peperomia", scientific: "Peperomia obtusifolia", art: "rosette", color: "#4c7d55",
    hoja: "gruesas", crece: "derecha", flores: false,
    rasgos: { hojas: "Redondas, gruesas y brillantes", borde: "Liso", tallo: "Corto y firme", forma: "Mata baja" },
    confirma: "mira si las hojas son redondas, gruesas y muy brillantes, en tallos cortos",
    light: "Media", water: "Cada 10-14 días", size: "25-30 cm", pets: "segura",
  },
];

const HOJA_TXT: Record<Hoja, string> = {
  agujeros: "grandes y con agujeros",
  gruesas: "gruesas, como de goma",
  largas: "largas y delgadas",
  corazon: "en forma de corazón",
};
const CRECE_TXT: Record<Crece, string> = {
  cuelga: "cuelga o trepa",
  derecha: "sale derecha de la tierra",
  roseta: "forma una rosa baja",
};

/** Rasgos que dio el usuario: lo que respondió o, si no, lo que se lee en su mensaje. */
function rasgosDe(t: string, brief: Brief) {
  const hoja = (brief.leaf ||
    (/agujero|cortes|perforad|rasgad/.test(t) ? "agujeros"
      : /carnosa|gruesa|suculent|goma/.test(t) ? "gruesas"
        : /espada|cinta|alargada|largas/.test(t) ? "largas"
          : /coraz[oó]n/.test(t) ? "corazon" : "")) as Hoja | "";
  const crece = (brief.growth ||
    (/colgante|cuelga|trepa|enredadera/.test(t) ? "cuelga"
      : /roseta|rosa baja/.test(t) ? "roseta"
        : /erguid|derecha/.test(t) ? "derecha" : "")) as Crece | "";
  const flores = brief.bloom || (/\bflor/.test(t) ? "si" : "");
  return { hoja, crece, flores };
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function toCandidate(p: PlantaId): Candidate {
  return {
    id: p.id,
    name: p.name,
    scientific: p.scientific,
    art: p.art,
    color: p.color,
    fit: p.rasgos.hojas,
    needs: p.rasgos.forma,
    light: p.light,
    water: p.water,
    size: p.size,
    difficulty: 1,
    pets: p.pets,
  };
}

/** Busca en la etiqueta un nombre conocido, común o científico. */
export function plantaPorNombre(texto: string): PlantaId | null {
  const t = texto.toLowerCase();
  return (
    PLANTAS_ID.find((p) => t.includes(p.scientific.toLowerCase())) ??
    PLANTAS_ID.find((p) => t.includes(p.name.toLowerCase())) ??
    PLANTAS_ID.find((p) => t.includes(p.scientific.split(" ")[0].toLowerCase())) ??
    null
  );
}

export function plantaPorId(id: string): PlantaId | undefined {
  return PLANTAS_ID.find((p) => p.id === id);
}

/** Respuesta de «Identificar»: las plantas posibles, ordenadas por cuántos rasgos coinciden. */
export function identifyContent(t: string, brief: Brief) {
  // Plan 3.2: si la etiqueta trae el nombre, ya casi está resuelto.
  if (brief.label === "si") {
    const dice = t.split(/dice:?/i)[1]?.trim() ?? t;
    const p = plantaPorNombre(dice);
    if (p) return { confirmada: p };
    return {
      sinNombre: dice.replace(/[.\s]+$/, ""),
    };
  }

  const r = rasgosDe(t, brief);
  const puntaje = (p: PlantaId) =>
    (r.hoja && p.hoja === r.hoja ? 2 : 0) +
    (r.crece && p.crece === r.crece ? 1 : 0) +
    (r.flores ? ((r.flores === "si") === p.flores ? 1 : 0) : 0);
  const orden = [...PLANTAS_ID].sort((a, b) => puntaje(b) - puntaje(a)).slice(0, 3);
  const unica = puntaje(orden[0]) > puntaje(orden[1]);

  const candidates: Candidate[] = orden.map((p, i) => {
    const reasons: { ok: boolean; text: string }[] = [];
    if (r.hoja)
      reasons.push(p.hoja === r.hoja
        ? { ok: true, text: `Hojas ${HOJA_TXT[r.hoja]}, como dijiste.` }
        : { ok: false, text: `Sus hojas son ${p.rasgos.hojas.toLowerCase()}.` });
    if (r.crece)
      reasons.push(p.crece === r.crece
        ? { ok: true, text: `${cap(CRECE_TXT[r.crece])}, como la tuya.` }
        : { ok: false, text: `${cap(CRECE_TXT[p.crece])}.` });
    if (r.flores === "si")
      reasons.push(p.flores ? { ok: true, text: "Da flores, como la tuya." } : { ok: false, text: "En casa casi nunca da flores." });
    if (r.flores === "no" && p.flores) reasons.push({ ok: false, text: "Normalmente tiene flores." });
    return {
      ...toCandidate(p),
      reasons,
      rasgos: p.rasgos,
      probable: i === 0 && unica,
    };
  });

  const esencia = unica
    ? `Por lo que me contaste, lo más probable es que sea ${orden[0].una}. Pon tu planta al lado y compárala con cada opción, fila por fila.`
    : "Puede ser una de estas tres plantas. Pon tu planta al lado y compárala con cada opción, fila por fila.";

  return {
    candidates,
    esencia,
    distinguir: orden.map((p) => `${cap(p.una)}: ${p.confirma}.`).join(" "),
    faltaFlores: !r.flores,
  };
}

/** Respuesta «Es una …»: el nombre decidido (subtarea 3.4) y cómo confirmarlo. */
export function confirmContent(p: PlantaId, otras: PlantaId[] = []) {
  return {
    title: `Es ${p.una}`,
    species: p.scientific,
    esencia: `Es ${p.una}. En los viveros la vas a encontrar como «${p.name}», y en la etiqueta suele decir ${p.scientific}. Para confirmarlo, ${p.confirma}.`,
    actions: [
      `Confírmalo: ${p.confirma}`,
      `Anota su nombre: ${p.name} (${p.scientific})`,
      "Si todavía dudas, lleva una hoja a un vivero y pregunta",
    ],
    params: [
      { label: "Hojas", value: p.rasgos.hojas },
      { label: "Borde", value: p.rasgos.borde },
      { label: "Tallo", value: p.rasgos.tallo },
      { label: "Forma", value: p.rasgos.forma },
    ],
    sections: otras.length
      ? [{ title: "Con qué se confunde", body: otras.map((o) => `${cap(o.una)}: ${o.rasgos.hojas.toLowerCase()}, y ${o.rasgos.forma.toLowerCase()}.`).join(" ") }]
      : [],
    reconocer: { name: p.name, scientific: p.scientific },
  };
}
