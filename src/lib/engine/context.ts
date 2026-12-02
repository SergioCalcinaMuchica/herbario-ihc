import type { Branch, Brief, Candidate, Card, Criterio, Descarte } from "../types";
import { detectBrief, PLANTAS_CUIDADO } from "../brief";
import { FLOWERS, HERBS, LOW_LIGHT, SAFE, SAFE_SUN, SUN } from "../data/candidates";
import { SORPRESAS } from "../data/reconocer";
import { maxSize } from "./ajustes";

interface SelectionSet {
  candidates: Candidate[];
  label: string;
  blurb: string;
  why: string;
  descartes: Descarte[];
}

export function isSelection(input: string, brief: Brief = {}): boolean {
  // Si el usuario eligió una de las tres tareas, manda esa tarea y no las palabras sueltas.
  if (brief.goal) return brief.goal === "elegir";
  return /elegir|escoger|recomienda|recomiéndame|sugiere|sugerencias|ideas|opciones|quiero una planta|busco una planta|planta para|qué planta|que planta/.test(
    input.toLowerCase(),
  );
}

function wantsPets(t: string, brief: Brief = {}): boolean {
  // Lo que el usuario respondió (o cambió en «Lo que sé de ti») manda sobre las palabras del mensaje.
  if (brief.pets) return brief.pets === "mascotas";
  return /gato|perro|mascota|niñ|toxic/.test(t);
}

/** Para qué quiere la planta: lo que respondió o, si no, lo que se lee en su mensaje. */
export function purposeOf(t: string, brief: Brief = {}): "decorar" | "regalar" | "cocinar" {
  if (brief.purpose) return brief.purpose;
  if (/regal/.test(t)) return "regalar";
  if (/cocin|\bté\b|hierba|arom[aá]tica|infusi/.test(t)) return "cocinar";
  return "decorar";
}

/** Cuánta luz pide una planta, de 1 (poca) a 3 (sol directo). */
function lightLevel(light: string): number {
  const l = light.toLowerCase();
  if (/sol o media/.test(l)) return 2.5;
  if (/sol/.test(l)) return 3;
  if (/poca o media/.test(l)) return 1.5;
  if (/poca/.test(l)) return 1;
  return 2;
}

/** Cuánta luz tiene el lugar del usuario, si lo dijo. */
function userLight(t: string, brief: Brief): number | null {
  if (brief.light) return brief.light === "sol" ? 3 : brief.light === "indirecta" ? 2 : 1;
  if (/sol directo|solead|terraza/.test(t)) return 3;
  if (/poca luz|sin sol|sombra|ventana norte/.test(t)) return 1;
  return null;
}

/** Por qué cada candidata encaja o no con lo que contó el usuario, y un dato curioso en la primera que lo tenga. */
function explain(list: Candidate[], t: string, brief: Brief, purpose: string): Candidate[] {
  const light = purpose === "regalar" ? null : userLight(t, brief);
  const pets = wantsPets(t, brief);
  let surprised = false;
  return list.map((c) => {
    const reasons: { ok: boolean; text: string }[] = [];
    if (light !== null) {
      const need = lightLevel(c.light);
      if (Math.abs(need - light) <= 0.5)
        reasons.push({
          ok: true,
          text:
            light === 1
              ? "Vive con poca luz, como tu lugar."
              : light === 3
                ? "Aguanta el sol directo de tu lugar."
                : "Le gusta la luz indirecta, como la de tu lugar.",
        });
      else if (need > light)
        reasons.push({
          ok: false,
          text: purpose === "cocinar" ? "Necesita más sol del que tiene tu lugar." : "Prefiere algo más de luz que la de tu lugar.",
        });
      else reasons.push({ ok: false, text: "Prefiere menos sol que el de tu lugar." });
    }
    if (pets) {
      if (c.pets === "segura") reasons.push({ ok: true, text: "No hace daño a tu gato o perro." });
      else if (c.pets === "precaucion") reasons.push({ ok: false, text: "Puede caerle mal a tu mascota si come mucho." });
      else reasons.push({ ok: false, text: "Es tóxica si tu mascota muerde sus hojas." });
    }
    const limite = LIMITE_ESPACIO[brief.space ?? ""];
    if (purpose !== "regalar" && limite) {
      if (maxSize(c) <= limite) reasons.push({ ok: true, text: "Cabe en tu espacio." });
      else reasons.push({ ok: false, text: `Puede crecer más que tu espacio: ${c.size}.` });
    }
    if (purpose === "regalar" && c.difficulty === 1)
      reasons.push({ ok: true, text: "Es fácil de cuidar, buena para alguien que empieza." });
    if (purpose === "regalar" && brief.flowers === "si") reasons.push({ ok: true, text: "Da flores." });
    const surprise = !surprised ? SORPRESAS[c.id] : undefined;
    if (surprise) surprised = true;
    return { ...c, reasons, surprise };
  });
}

/**
 * «Lo que tuve en cuenta»: cada dato que dio el usuario y por qué importa al escoger.
 * Así aprende el criterio y no solo el resultado.
 */
const ARTICULO: Record<string, string> = {
  Potos: "el potos",
  ZZ: "la ZZ",
  Sansevieria: "la sansevieria",
  Aloe: "el aloe",
  Lavanda: "la lavanda",
  Cactus: "el cactus",
  Calathea: "la calathea",
  Helecho: "el helecho",
  Monstera: "la monstera",
  Orquídea: "la orquídea",
};

/** «como el potos, la ZZ y la sansevieria», con las plantas descartadas por ese motivo. */
function como(descartes: Descarte[]): string {
  const names = descartes.map((d) => ARTICULO[d.name] ?? d.name.toLowerCase());
  if (!names.length) return "";
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`;
  return `, como ${list}`;
}

export function criteriaFor(t: string, brief: Brief = {}, descartes: Descarte[] = []): Criterio[] {
  const purpose = purposeOf(t, brief);
  const out: Criterio[] = [];
  // Las plantas descartadas se nombran dentro del criterio que las descartó, para que el usuario
  // reconozca las comunes que no le convienen. Al cocinar o regalar no se nombran.
  const nombrar = purpose === "decorar";
  const porMascotas = nombrar ? descartes.filter((d) => /t[óo]xic|mascota/.test(d.why)) : [];
  const porLuz = nombrar ? descartes.filter((d) => !porMascotas.includes(d)) : [];
  if (purpose === "decorar")
    out.push({ dato: "Para decorar", porque: "Busqué plantas de hojas vistosas que viven bien dentro de casa." });
  if (purpose === "regalar")
    out.push({ dato: "Para regalar", porque: "Como no conoces la casa de quien la recibe, busqué plantas fáciles que aguantan olvidos." });
  if (purpose === "cocinar")
    out.push({ dato: "Para cocinar", porque: "Busqué hierbas que se usan en la cocina y que se cosechan cortando las puntas." });
  if (purpose === "regalar") {
    if (brief.flowers === "si")
      out.push({ dato: "Con flores", porque: "Las plantas con flor piden más luz y atención, así que escogí las que florecen bien dentro de casa." });
    if (brief.flowers === "no")
      out.push({ dato: "Solo hojas", porque: "Las plantas de hojas se mantienen bonitas todo el año y son más fáciles de cuidar." });
  } else {
    const light = userLight(t, brief);
    if (light === 1)
      out.push({
        dato: "No le llega el sol",
        porque: purpose === "cocinar"
          ? "Las hierbas necesitan sol. En un lugar sin sol crecen débiles y con poco sabor."
          : `Con poca luz solo algunas plantas crecen bien. Las que piden más luz se ponen pálidas y estiradas${como(porLuz)}.`,
      });
    if (light === 2)
      out.push({ dato: "Le llega sol un rato", porque: "Con luz suave crecen bien las plantas de interior. Las que piden sol fuerte se estiran buscando luz." });
    if (light === 3)
      out.push({ dato: "Le llega sol directo", porque: `El sol directo quema las hojas de las plantas de sombra${como(porLuz)}. Por eso escogí plantas que lo aguantan.` });
  }
  if (purpose !== "regalar" && brief.space === "pequeno")
    out.push({ dato: "Poco espacio", porque: "Busqué plantas que no pasen de unos 40 cm, para que entren en una mesa o un estante." });
  if (purpose !== "regalar" && brief.space === "mediano")
    out.push({ dato: "Espacio mediano", porque: "Busqué plantas de hasta un metro, que entran en un rincón del piso." });
  if (purpose !== "regalar" && brief.space === "amplio")
    out.push({ dato: "Mucho espacio", porque: "Pude incluir plantas que crecen grandes." });
  if (wantsPets(t, brief))
    out.push({ dato: "Hay gatos o perros", porque: `Descarté las plantas que les hacen daño si muerden sus hojas${como(porMascotas)}.` });
  else if (brief.pets === "sin_mascotas")
    out.push({ dato: "No hay mascotas", porque: "Pude incluir plantas que serían peligrosas para un gato o un perro." });
  return out;
}

/** Tamaño máximo en cm que cabe en el espacio que dijo el usuario. */
const LIMITE_ESPACIO: Record<string, number> = { pequeno: 40, mediano: 100, amplio: Infinity };

/**
 * Si el usuario dijo cuánto espacio tiene, cambia las candidatas que no caben por otras
 * igual de seguras y de luz parecida. Si no hay otra, la deja y su tarjeta lo avisa.
 */
function ajustarEspacio(list: Candidate[], brief: Brief, pets: boolean): Candidate[] {
  const limite = LIMITE_ESPACIO[brief.space ?? ""] ?? Infinity;
  if (limite === Infinity) return list;
  const pool = [...LOW_LIGHT, ...SAFE, ...SUN, ...FLOWERS, ...SAFE_SUN];
  const usadas = new Set(list.map((c) => c.name));
  return list.map((c) => {
    if (maxSize(c) <= limite) return c;
    const otra = pool.find(
      (o) =>
        !usadas.has(o.name) &&
        maxSize(o) <= limite &&
        Math.abs(lightLevel(o.light) - lightLevel(c.light)) <= 0.5 &&
        (!pets || o.pets === "segura"),
    );
    if (!otra) return c;
    usadas.add(otra.name);
    return otra;
  });
}

export function selectionSet(t: string, brief: Brief = {}): SelectionSet {
  const purpose = purposeOf(t, brief);
  const set = pickSet(t, brief, purpose);
  const candidates = purpose === "decorar" ? ajustarEspacio(set.candidates, brief, wantsPets(t, brief)) : set.candidates;
  return { ...set, candidates: explain(candidates, t, brief, purpose) };
}

function pickSet(t: string, brief: Brief, purpose: string): SelectionSet {
  const sun = brief.light ? brief.light === "sol" : /\bsol\b|solead|terraza|balc[oó]n/.test(t);
  const pets = wantsPets(t, brief);

  if (purpose === "cocinar") {
    const noSun = brief.light === "poca" || brief.light === "indirecta";
    return {
      candidates: HERBS,
      label: "Hierbas para cocinar",
      blurb: noSun
        ? "Tres hierbas para cocinar. Ojo, todas necesitan al menos 4 horas de sol, y en un lugar sin sol crecen débiles y con poco sabor."
        : "Tres hierbas para cocinar o hacer té. Las tres crecen bien con sol directo y se cosechan cortando las puntas.",
      why: "Escogí hierbas fáciles que se usan mucho en la cocina; descarté las que duran poco en maceta.",
      descartes: [
        { name: "Cilantro", why: "Florece muy rápido en maceta y deja de dar hojas." },
        { name: "Perejil", why: "Crece lento al principio y tarda en dar hojas." },
      ],
    };
  }
  if (purpose === "regalar") {
    if (brief.flowers === "si" || (!brief.flowers && /flor|flore/.test(t)))
      return {
        candidates: FLOWERS,
        label: "Plantas con flor para regalar",
        blurb: "Tres plantas con flor para regalar. La orquídea es la que más dura en flor y la violeta, la que menos espacio ocupa.",
        why: "Escogí flores de interior que duran; descarté las que necesitan sol o poda.",
        descartes: [
          { name: "Rosa", why: "Necesita sol directo y poda, y es difícil para quien empieza." },
          { name: "Crisantemo", why: "Se ve muy bien, pero en interior suele durar una sola floración." },
        ],
      };
    return {
      candidates: [SAFE[0], LOW_LIGHT[0], SAFE[1]],
      label: "Plantas fáciles para regalar",
      blurb: "Tres plantas fáciles para regalar. Como no sabes cómo es la casa de quien la recibe, escogí las que aguantan poca luz y olvidos de riego.",
      why: "Escogí plantas que aguantan casi cualquier casa; descarté las que piden cuidados especiales.",
      descartes: [
        { name: "Calathea", why: "Es muy bonita, pero se le secan los bordes si el aire está seco." },
        { name: "Helecho", why: "Necesita riego frecuente y aire húmedo." },
      ],
    };
  }
  if (pets && sun) {
    return {
      candidates: SAFE_SUN,
      label: "Suculentas seguras al sol",
      blurb: "Tres suculentas que aguantan sol directo, riego espaciado y conviven con mascotas.",
      why: "Prioricé seguridad con mascotas y sol directo; descarté aloe, lavanda y las de sombra.",
      descartes: [
        { name: "Aloe", why: "Le encanta el sol, pero es tóxico para gatos y perros." },
        { name: "Lavanda", why: "Da flores y aroma, pero puede caerle mal a tu mascota." },
        { name: "Cactus", why: "Aguanta sol y olvidos, pero sus espinas lastiman a las mascotas curiosas." },
      ],
    };
  }
  if (pets) {
    return {
      candidates: SAFE,
      label: "Plantas seguras con mascotas",
      blurb: "Tres plantas que no hacen daño a gatos ni perros. La cinta es la que mejor vive con poca luz.",
      why: "Prioricé seguridad con mascotas y riego espaciado; descarté potos, ZZ y sansevieria.",
      descartes: [
        { name: "Potos", why: "Aguanta poca luz, pero es tóxico para gatos y perros." },
        { name: "ZZ", why: "Es muy resistente, pero es tóxica si tu mascota muerde sus hojas." },
        { name: "Sansevieria", why: "Aguanta olvidos, pero es tóxica para gatos y perros." },
      ],
    };
  }
  if (/flor|flore/.test(t)) {
    return {
      candidates: FLOWERS,
      label: "Plantas con flor",
      blurb: "Tres opciones con flor en interior: la orquídea dura más y la violeta ocupa menos.",
      why: "Prioricé flor duradera y luz indirecta; descarté las que piden sol directo.",
      descartes: [{ name: "Rosa", why: "Necesita sol directo y poda frecuente." }],
    };
  }
  if (sun) {
    return {
      candidates: SUN,
      label: "Plantas de sol",
      blurb: "Tres plantas de sol directo y riego espaciado: el cactus es el más resistente y la lavanda, el más aromático.",
      why: "Prioricé sol directo y sustrato drenante; descarté las de sombra.",
      descartes: [
        { name: "Potos", why: "Con sol directo se le queman las hojas." },
        { name: "Calathea", why: "El sol directo le quema y le destiñe las hojas." },
        { name: "Helecho", why: "Se seca muy rápido con sol directo." },
      ],
    };
  }
  return {
    candidates: LOW_LIGHT,
    label: "Plantas de poca luz",
    blurb: "Tres plantas que viven en interior con poca luz y riego cada dos semanas. La sansevieria es la más dura; el potos, la que más crece.",
    why: "Prioricé luz indirecta, riego espaciado y tamaño de interior; descarté las que no toleran poca luz.",
    descartes: [
      { name: "Monstera", why: "Es muy decorativa, pero con poca luz no le salen hojas con cortes." },
      { name: "Orquídea", why: "Necesita luz más fuerte para volver a florecer." },
      { name: "Cactus", why: "Necesita sol directo varias horas." },
    ],
  };
}

export function selectionConstraints(t: string, brief: Brief = {}): string[] {
  // Lo que respondió el usuario manda sobre las palabras sueltas del mensaje.
  const out: string[] = [];
  const light =
    brief.light ||
    (/sol directo|solead|terraza/.test(t) ? "sol" : /poca luz|sombra|sin sol|interior/.test(t) ? "poca" : "");
  if (light === "poca") out.push("Poca luz");
  if (light === "sol") out.push("Sol directo");
  if (brief.water === "bajo" || /quincenal|15 días|dos semanas|poco riego/.test(t)) out.push("Riego quincenal");
  if (wantsPets(t, brief)) out.push("Sin tóxicas para mascotas");
  if (brief.flowers === "si" || (!brief.flowers && /\bflor|flores/.test(t))) out.push("Con flor");
  const space = brief.space || (/pequeñ|escritorio|estante|baño/.test(t) ? "pequeno" : "");
  if (space === "pequeno") out.push("Poco espacio");
  return [...new Set(out)];
}

export function titleFor(input: string, brief: Brief = {}): string {
  const t = input.toLowerCase();
  if (isSelection(t, brief)) return selectionSet(t, brief).label;
  if (/bicho|pulg|araña|plaga/.test(t)) return "Plaga en el envés";
  if (/amarill|cloros|mancha|hoja/.test(t)) return "Manchas y amarilleamiento";
  if (/riego|agua|regar|humedad/.test(t)) return "Riego por peso";
  if (/trasplant|maceta|sustrato|tierra/.test(t))
    return "Trasplante paso a paso";
  if (/pod|bonsái|bonsai|alambr|abon/.test(t)) return "Poda de formación";
  return "Faltan dos datos";
}

/** Supuestos legibles que el usuario puede editar antes de sembrar. */
export function suggestAssumptions(
  input: string,
  brief: Brief = {},
): { id: string; text: string }[] {
  const t = input.toLowerCase();
  if (t.trim().length < 4) return [];
  const out: { id: string; text: string }[] = [];

  // Solo se supone lo que se deduce del relato; lo que falta se pregunta, no se rellena.
  if (/tierra.*h[úu]med|sustrato.*h[úu]med/.test(t) && !brief.water) {
    out.push({
      id: "riego_reciente",
      text: "El sustrato húmedo puede venir de un riego reciente",
    });
  }
  // Al escoger una planta todavía no hay maceta, así que no se supone nada de ella.
  // Al identificar tampoco importa la maceta.
  if (!isSelection(t, brief) && brief.goal !== "identificar" && !brief.drainage && !/dren|orificio|agujero/.test(t)) {
    out.push({ id: "drenaje", text: "La maceta tiene orificio de drenaje" });
  }
  if (/amarill|mancha/.test(t) && !/semana|día|dias|mes/.test(t)) {
    out.push({ id: "tiempo", text: "El síntoma lleva menos de una semana" });
  }
  if (isSelection(t, brief) && purposeOf(t, brief) !== "regalar" && !brief.space) {
    out.push({
      id: "tamano",
      text: "El espacio admite una maceta de hasta 20 cm de diámetro",
    });
  }
  return out.slice(0, 2);
}

function assumptionTopics(text: string): string[] {
  const t = text.toLowerCase();
  const out: string[] = [];
  if (/luz|sol|sombra|ventana/.test(t)) out.push("luz");
  if (/riego|agua|regar|humedad|seca|seco/.test(t)) out.push("riego");
  if (/dren|orificio|maceta|sustrato/.test(t)) out.push("drenaje");
  if (/interior|exterior|terraza|balc|habitaci|baño|oficina/.test(t))
    out.push("lugar");
  if (/mascota|gato|perro|niñ|toxic/.test(t)) out.push("mascotas");
  if (/semana|día|dias|mes|empez/.test(t)) out.push("tiempo");
  if (/espacio|cm|diámetro|grande|peque/.test(t)) out.push("espacio");
  return out;
}

/** Sustituye solo cartas generadas; conserva lo que el usuario confirmó, editó o escribió. */
export function mergeGenerated(existing: Card[], generated: Card[]): Card[] {
  const keep = existing.filter((c) => c.phase !== "generacion");
  const covered = new Set(
    keep
      .filter((c) => c.type === "supuesto")
      .flatMap((c) => assumptionTopics(c.text)),
  );
  const keys = new Set(keep.map((c) => `${c.type}|${c.text}`));
  const fresh = generated
    .filter((c) => !keys.has(`${c.type}|${c.text}`))
    .filter(
      (c) =>
        c.type !== "supuesto" ||
        !assumptionTopics(c.text).some((topic) => covered.has(topic)),
    )
    .map((c) => ({ ...c, phase: "generacion" as const }));
  return [...keep, ...fresh];
}

export function briefSummary(brief: Brief | undefined): string[] {
  if (!brief) return [];
  const out: string[] = [];
  const goal = (
    {
      elegir: "Escoger una planta",
      identificar: "Identificar una planta",
      diagnosticar: "Diagnosticar",
      cuidar: "Conocer sus cuidados",
    } as Record<string, string>
  )[brief.goal ?? ""];
  const light = (
    {
      poca: "Luz poca",
      indirecta: "Luz indirecta",
      sol: "Sol directo",
    } as Record<string, string>
  )[brief.light ?? ""];
  const water = (
    { bajo: "Riego bajo", medio: "Riego medio", alto: "Riego alto" } as Record<
      string,
      string
    >
  )[brief.water ?? ""];
  const drain = (
    {
      si: "Con drenaje",
      no: "Sin drenaje",
      no_se: "Drenaje por confirmar",
    } as Record<string, string>
  )[brief.drainage ?? ""];
  const pets = (
    { mascotas: "Con mascotas", sin_mascotas: "Sin mascotas" } as Record<
      string,
      string
    >
  )[brief.pets ?? ""];
  const space = (
    { pequeno: "Poco espacio", mediano: "Espacio mediano", amplio: "Mucho espacio" } as Record<
      string,
      string
    >
  )[brief.space ?? ""];
  const since = (
    {
      menos_semana: "Empezó esta semana",
      semanas: "Dos o tres semanas",
      meses: "Más de un mes",
    } as Record<string, string>
  )[brief.since ?? ""];
  const recent = (
    {
      abono: "Abono reciente",
      trasplante: "Trasplante reciente",
      nada: "Sin abono ni trasplante",
    } as Record<string, string>
  )[brief.recent ?? ""];
  const purpose = (
    { decorar: "Para decorar", regalar: "Para regalar", cocinar: "Para cocinar" } as Record<string, string>
  )[brief.purpose ?? ""];
  const flowers = (
    { si: "Con flores", no: "Solo hojas" } as Record<string, string>
  )[brief.flowers ?? ""];
  const label = ({ si: "Con etiqueta", no: "Sin etiqueta" } as Record<string, string>)[brief.label ?? ""];
  const plant = PLANTAS_CUIDADO.find((p) => p.valor === brief.plant)?.texto ?? "";
  const caring = ({ si: "Ya la cuidas", no: "Recién llega" } as Record<string, string>)[brief.caring ?? ""];
  const leaf = (
    { agujeros: "Hojas con agujeros", gruesas: "Hojas gruesas", largas: "Hojas largas", corazon: "Hojas de corazón" } as Record<string, string>
  )[brief.leaf ?? ""];
  const growth = (
    { cuelga: "Cuelga o trepa", derecha: "Sale derecha", roseta: "Forma una rosa" } as Record<string, string>
  )[brief.growth ?? ""];
  const bloom = ({ si: "Con flores", no: "Sin flores" } as Record<string, string>)[brief.bloom ?? ""];
  [goal, plant, caring, purpose, flowers, label, leaf, growth, bloom, light, water, drain, pets, space, since, recent].forEach(
    (v) => v && out.push(v),
  );
  return out;
}

function speciesFromText(t: string): string | null {
  if (/calathea/.test(t)) return "Calathea orbifolia";
  if (/bonsái|bonsai|olmo/.test(t)) return "Ulmus parvifolia";
  if (/anturio/.test(t)) return "Anthurium andraeanum";
  if (/adansonii/.test(t)) return "Monstera adansonii";
  if (/monstera/.test(t)) return "Monstera deliciosa";
  if (/selloum|filodendro selloum/.test(t)) return "Thaumatophyllum bipinnatifidum";
  if (/\bcinta\b|malamadre/.test(t)) return "Chlorophytum comosum";
  if (/sansevieria/.test(t)) return "Dracaena trifasciata";
  if (/potos/.test(t)) return "Epipremnum aureum";
  if (/orquídea|orquidea|phalaenopsis/.test(t)) return "Phalaenopsis";
  if (/helecho|nephrolepis/.test(t)) return "Nephrolepis exaltata";
  return null;
}

/** Especie que el usuario nombró en su mensaje, sin heredar la de la rama. */
export function promptSpecies(input: string): string | null {
  return speciesFromText(input.toLowerCase());
}

export function detectSpecies(t: string, branch: Branch): string {
  if (branch.species && branch.species !== "Selección" && branch.species !== "Especie por identificar")
    return branch.species;
  return speciesFromText(t) ?? "Especie por identificar";
}

