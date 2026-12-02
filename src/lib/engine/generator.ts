import type { Branch, Brief, Candidate, Card, Criterio, Descarte, Rutina, Term } from "../types";
import { card, POR_QUE, VIGILAR } from "../data/factory";
import {
  criteriaFor,
  detectSpecies,
  isSelection,
  selectionConstraints,
  selectionSet,
} from "./context";
import { careExtra, careFor, careOrGeneric, careParams, careParamsFull, diasDeRiego } from "./cuidados";
import { confirmContent, identifyContent } from "./identificar";

export interface Generated {
  species: string;
  esencia: string;
  terms: Term[];
  actions: string[];
  params: { label: string; value: string }[];
  sections: { title: string; body: string }[];
  cards: Card[];
  milestones: string[];
  candidates?: Candidate[];
  descartes?: Descarte[];
  criterios?: Criterio[];
  rutina?: Rutina[];
  /** «Es una …» o «Cómo reconocer …»: la planta ya decidida. */
  reconocer?: { name: string; scientific: string };
  /** Título de la respuesta cuando la tarea lo define. */
  title?: string;
}

const RIEGO_USUARIO: Record<string, { texto: string; dias: number }> = {
  alto: { texto: "Cada 3 a 5 días", dias: 4 },
  medio: { texto: "Cada 7 a 10 días", dias: 8.5 },
  bajo: { texto: "Cada 2 semanas o más", dias: 15 },
};

/** Respuesta de la tarea «Conocer sus cuidados» (4.3), con su porqué (4.4) y, si ya la cuida, la comparación con su rutina (4.5). */
function careContent(species: string, brief: Brief = {}): Generated {
  const p = careOrGeneric(species);
  const e = careExtra(species);
  const known = careFor(species) !== null;

  const rutina: Rutina[] = [];
  let actions = p.actions;
  const actual = brief.caring === "si" && brief.water ? RIEGO_USUARIO[brief.water] : null;
  if (actual && known) {
    const [min, max] = diasDeRiego(p);
    const ok = actual.dias >= min - 1 && actual.dias <= max + 2;
    const cambio = ok
      ? "Sigue así: es lo que necesita."
      : actual.dias < min
        ? "Riégala menos seguido: con la tierra siempre mojada, las raíces se pudren."
        : "Riégala más seguido: la tierra se seca demasiado y las hojas se arrugan.";
    rutina.push({ dato: "Riego", haces: actual.texto, necesita: p.riego, ok, cambio });
    // Si debe cambiar algo, ese cambio es el primer paso de «Qué hacer».
    if (!ok) actions = [`Riégala ${p.riego.toLowerCase()} en lugar de ${actual.texto.toLowerCase()}`, ...p.actions.slice(0, 2)];
  }

  return {
    title: p.title,
    species,
    milestones: ["Luz y riego", "Tierra y maceta", "Por qué"],
    esencia: p.esencia,
    terms: [],
    actions,
    params: careParamsFull(p, species),
    // El porqué de cada dato está en «Preguntar → ¿Por qué?» de ese dato.
    sections: [
      { title: "En invierno y en verano", body: `En invierno, ${e.invierno[0].toLowerCase()}${e.invierno.slice(1)} En verano, ${e.verano[0].toLowerCase()}${e.verano.slice(1)}` },
      VIGILAR(p.vigilar),
    ],
    rutina: rutina.length ? rutina : undefined,
    cards: known
      ? [card("supuesto", "La planta está en interior", { confidence: "media" })]
      : [
          card("supuesto", "Es una planta de interior de hojas verdes", {
            confidence: "baja",
            detail: "No dijiste qué planta es. Dime su nombre para darte cuidados exactos.",
          }),
        ],
  };
}

/** Palabras que indican que el usuario quiere saber qué planta tiene. */
const IDENTIFY = /identificar|qu[ée] planta (es|tengo)|c[óo]mo se llama|porte colgante|en roseta|hojas.*carnosas|hojas.*espada|hojas.*agujeros/;


export function buildContent(
  input: string,
  branch: Branch,
  brief: Brief = {},
): Generated {
  const t = input.toLowerCase();
  const base = {
    species: detectSpecies(t, branch),
    milestones: ["Diagnóstico", "Acciones", "Parámetros"],
  };

  const identify =
    brief.goal === "identificar" || (!brief.goal && IDENTIFY.test(t));

  if (!identify && isSelection(t, brief)) {
    const set = selectionSet(t, brief);
    const cons = selectionConstraints(t, brief);
    // Lo que respondió el usuario manda sobre las palabras sueltas («no le llega el sol» contiene «sol»).
    const sun = brief.light ? brief.light === "sol" : /\bsol\b|solead|terraza|balc[oó]n/.test(t);
    return {
      title: "Tres opciones para escoger",
      species: "Selección",
      esencia: set.blurb,
      terms: [],
      // Sin «Qué hacer»: los pasos de la tarea ya están en el panel derecho.
      // En su lugar, el centro explica el criterio con «Lo que tuve en cuenta».
      actions: [],
      params: [],
      sections: [],
      criterios: criteriaFor(t, brief, set.descartes),
      descartes: set.descartes,
      cards: [
        ...cons
          .slice(0, 3)
          .map((c) =>
            card("preferencia", c, { scope: "hilo", source: "usuario" }),
          ),
        // Solo se supone la luz si el usuario no la dijo.
        ...(brief.light
          ? []
          : [
              card(
                "supuesto",
                sun ? "El espacio recibe sol directo varias horas" : "El espacio es de interior y sin sol directo",
                { confidence: "media" },
              ),
            ]),
      ],
      milestones: ["Candidatas", "Encaje", "Comparación"],
      candidates: set.candidates,
    };
  }

  if (identify) {
    const r = identifyContent(t, brief);
    if ("confirmada" in r && r.confirmada) {
      const c = confirmContent(r.confirmada);
      return {
        ...c,
        terms: [],
        cards: [card("hecho", `La etiqueta dice ${r.confirmada.scientific}`, { scope: "hilo", source: "usuario" })],
        milestones: ["Nombre", "Qué hacer", "Rasgos"],
      };
    }
    if ("sinNombre" in r) {
      return {
        title: "No reconozco ese nombre",
        species: "Especie por identificar",
        esencia: `No reconozco «${r.sinNombre}». Puede ser un nombre de otro lugar o estar incompleto. Cuéntame cómo son sus hojas y te muestro las plantas posibles.`,
        terms: [],
        actions: [],
        params: [],
        sections: [],
        cards: [],
        milestones: ["Etiqueta"],
      };
    }
    if ("agotadas" in r) {
      return {
        title: "¿Qué planta es?",
        species: "Especie por identificar",
        esencia: "Ya te mostré todas las plantas que conozco. Tu planta puede ser una que todavía no conozco: pide ayuda a alguien con la descripción de abajo y una foto.",
        terms: [],
        actions: [],
        params: [],
        sections: [],
        cards: [],
        milestones: ["Posibles plantas"],
        candidates: [],
      };
    }
    const id = r as Exclude<typeof r, { confirmada: unknown } | { sinNombre: unknown } | { agotadas: true }>;
    return {
      title: "¿Qué planta es?",
      species: "Especie por identificar",
      esencia: id.esencia,
      terms: [],
      actions: [
        "Pon tu planta al lado y compara sus hojas con las de cada opción",
        "Fíjate en el borde de la hoja y en el tallo, que es donde más se diferencian",
      ],
      params: [],
      sections: [{ title: "Cómo distinguirlas", body: id.distinguir }],
      cards: id.faltaFlores
        ? [card("supuesto", "Tu planta no tiene flores ahora", {
            confidence: "media",
            detail: "Si tiene flores, las plantas posibles cambian.",
          })]
        : [],
      milestones: ["Hojas", "Descarte", "Posibles plantas"],
      candidates: id.candidates,
    };
  }

  if (brief.goal === "cuidar") return careContent(brief.plant || base.species, brief);

  if (/amarill|cloros|mancha|hoja|bicho|pulg|araña/.test(t)) {
    if (/bicho|pulg|araña/.test(t)) {
      return {
        ...base,
        species: base.species,
        esencia:
          "Plaga de ácaros o cochinilla: revisa el envés y separa la planta del resto antes de tratar.",
        terms: [
          {
            word: "envés",
            plain: "cara de abajo de la hoja",
            def: "La cara inferior de la hoja, donde se refugian ácaros y cochinillas.",
          },
        ],
        actions: [
          "Aísla la planta",
          "Limpia el envés con algodón y alcohol",
          "Revisa cada 4 días durante 3 semanas",
        ],
        params: [
          { label: "Luz", value: "La actual" },
          { label: "Agua", value: "Sin cambios" },
          { label: "Tratamiento", value: "Jabón potásico" },
        ],
        sections: [
          POR_QUE(
            "Los ácaros prefieren aire seco y hojas con polvo; la cochinilla se esconde en los nervios.",
          ),
          VIGILAR("Si aparecen telarañas finas, el ácaro ya está extendido."),
        ],
        cards: [
          card("supuesto", "La planta está en interior y con aire seco", {
            confidence: "media",
          }),
          card("supuesto", "Hay puntos plateados en el envés", {
            confidence: "media",
            detail: "La IA lo dedujo del síntoma. Confírmalo solo si lo viste.",
          }),
        ],
      };
    }
    const drainageLabel =
      brief.drainage === "no" ? "Sin drenaje" : "Con drenaje";
    const waterLabel =
      brief.water === "bajo"
        ? "Cada 2 semanas"
        : brief.water === "alto"
          ? "Cada 3-5 días"
          : "Cada 7-10 días";
    const sinceNote =
      brief.since === "menos_semana"
        ? VIGILAR(
            "El cambio es reciente: aísla la planta y observa 48 h antes de cambiar todo el cuidado.",
          )
        : brief.since === "meses"
          ? VIGILAR(
              "Lleva meses: el daño es crónico; corrige sustrato y riego, no solo la hoja.",
            )
          : null;
    const withSince = (sections: { title: string; body: string }[]) => {
      if (!sinceNote) return sections;
      const index = sections.findIndex((section) => section.title === sinceNote.title);
      if (index === -1) return [...sections, sinceNote];
      return sections.map((section, i) =>
        i === index ? { ...section, body: `${section.body} ${sinceNote.body}` } : section,
      );
    };

    const leafCards = [
      brief.drainage === "si"
        ? card("hecho", "La maceta drena")
        : brief.drainage === "no"
          ? card("hecho", "La maceta no drena")
          : card("supuesto", "La maceta tiene orificio de drenaje", {
              confidence: "alta",
            }),
      brief.water === "alto"
        ? card("hecho", "Riegas cada 3-5 días")
        : brief.water === "medio"
          ? card("hecho", "Riegas cada 7-10 días")
          : brief.water === "bajo"
            ? card("hecho", "Riegas cada 2 semanas o más")
            : card("supuesto", "El riego actual es cada 4 días", {
                confidence: "media",
                detail:
                  "No lo dijiste tú: la IA lo asumió a partir del síntoma.",
              }),
      brief.recent === "abono"
        ? card("hecho", "Has abonado en las últimas semanas")
        : brief.recent === "trasplante"
          ? card("hecho", "La trasplantaste hace poco")
          : brief.recent === "nada"
            ? card("hecho", "No la has abonado ni trasplantado")
            : card("supuesto", "Has abonado en las últimas 3 semanas", {
                confidence: "media",
              }),
    ];

    if (brief.drainage === "no") {
      return {
        ...base,
        esencia:
          "Exceso de agua por falta de drenaje: la raíz se queda sin aire y las hojas amarillean desde abajo.",
        terms: [
          {
            word: "pudrición radicular",
            plain: "raíces podridas por exceso de agua",
            def: "La raíz pierde aire, se ablanda y deja de absorber agua aunque el sustrato esté húmedo.",
          },
        ],
        actions: [
          "Trasplanta a una maceta con agujeros",
          "Vacía el plato y no riegues hasta que el sustrato pierda peso",
          "Retira las raíces blandas al trasplantar",
        ],
        params: [
          { label: "Luz", value: "Indirecta" },
          { label: "Agua", value: "Cuando el sustrato pese la mitad" },
          { label: "Drenaje", value: "Sin drenaje" },
          { label: "Sustrato", value: "Con perlita" },
        ],
        sections: withSince([
          POR_QUE(
            "Sin salida, el agua ocupa los poros y la raíz no puede respirar.",
          ),
          VIGILAR(
            "Si el tallo se ablanda en la base, el daño ya es grave: trasplanta hoy.",
          ),
        ]),
        cards: leafCards,
      };
    }

    if (brief.water === "alto") {
      return {
        ...base,
        esencia:
          "Riego demasiado frecuente: el sustrato nunca se airea y la raíz empieza a pudrirse aunque la maceta drene.",
        terms: [],
        actions: [
          "Espera a que los primeros 3 cm estén secos",
          "Riega hasta que drene y vacía el plato",
          "No riegues por calendario: pesa la maceta",
        ],
        params: [
          { label: "Luz", value: "Indirecta" },
          { label: "Agua", value: waterLabel },
          { label: "Drenaje", value: drainageLabel },
          { label: "Abono", value: "Suspender" },
        ],
        sections: withSince([
          POR_QUE(
            "La raíz necesita aire entre riego y riego; el agua permanente la asfixia.",
          ),
          VIGILAR(
            "Si las hojas nuevas salen negras, el exceso ya llega al cuello de la planta.",
          ),
        ]),
        cards: leafCards,
      };
    }

    if (brief.water === "bajo") {
      return {
        ...base,
        esencia:
          "Riego escaso: los bordes se secan y las hojas se enrollan porque la planta no alcanza el agua.",
        terms: [
          {
            word: "borde pajizo",
            plain: "borde seco y amarillo",
            def: "La punta de la hoja se seca primero porque es la zona más lejana al sistema vascular.",
          },
        ],
        actions: [
          "Riega a fondo hasta que salga por el drenaje",
          "Repite a los 10 minutos si el sustrato está muy seco",
          "Revisa que el agua no resbale por los lados",
        ],
        params: [
          { label: "Luz", value: "Indirecta" },
          { label: "Agua", value: waterLabel },
          { label: "Drenaje", value: drainageLabel },
          { label: "Sustrato", value: "Que retenga algo de humedad" },
        ],
        sections: withSince([
          POR_QUE(
            "Un riego escaso moja solo la superficie y deja el centro seco.",
          ),
          VIGILAR(
            "Si el sustrato se separa de la maceta, el agua resbala sin llegar a la raíz.",
          ),
        ]),
        cards: leafCards,
      };
    }

    if (brief.recent === "abono") {
      return {
        ...base,
        esencia:
          "Exceso de sales por abono reciente: el amarilleamiento aparece entre los nervios y los bordes se secan.",
        terms: [
          {
            word: "clorosis internerveal",
            plain: "amarilleamiento entre los nervios",
            def: "La hoja pierde verde entre los nervios, que siguen oscuros.",
          },
        ],
        actions: [
          "Riega hasta que salga agua por el drenaje",
          "Suspende el abono 3 semanas",
          "Usa agua reposada 24 h",
        ],
        params: [
          { label: "Luz", value: "Indirecta" },
          { label: "Agua", value: waterLabel },
          { label: "Abono", value: "Suspender" },
          { label: "Drenaje", value: drainageLabel },
        ],
        sections: withSince([
          POR_QUE(
            "El exceso de fertilizante acumula sales y bloquea la absorción de magnesio.",
          ),
          VIGILAR(
            "Si el nervio central también amarillea, revisa el drenaje antes de abonar.",
          ),
        ]),
        cards: leafCards,
      };
    }

    if (brief.recent === "trasplante") {
      return {
        ...base,
        esencia:
          "Estrés de trasplante: la raíz aún no se ha asentado y la hoja pierde agua más rápido de lo que absorbe.",
        terms: [],
        actions: [
          "Sombra suave y sin abono durante 2 semanas",
          "Riega solo cuando el sustrato pierda peso",
          "No muevas la maceta ni aprietes el sustrato",
        ],
        params: [
          { label: "Luz", value: "Indirecta suave" },
          { label: "Agua", value: "Según peso" },
          { label: "Abono", value: "Suspender 2 semanas" },
          { label: "Drenaje", value: drainageLabel },
        ],
        sections: withSince([
          POR_QUE(
            "Al trasplantar se pierden pelos absorbentes y la planta tarda en recuperar la raíz.",
          ),
          VIGILAR(
            "Si pasadas dos semanas no hay hoja nueva, revisa humedad y drenaje.",
          ),
        ]),
        cards: leafCards,
      };
    }

    if (brief.recent === "nada") {
      return {
        ...base,
        esencia:
          "Sin abono ni trasplante reciente, el amarilleamiento apunta a riego o drenaje. Revisa la humedad antes de cambiar nada.",
        terms: [],
        actions: [
          "Comprueba la humedad a 3 cm de profundidad",
          "Riega solo si está seco",
          "Revisa que el plato no acumule agua",
        ],
        params: [
          { label: "Luz", value: "Indirecta" },
          { label: "Agua", value: waterLabel },
          { label: "Drenaje", value: drainageLabel },
          { label: "Abono", value: "Sin cambios" },
        ],
        sections: withSince([
          POR_QUE(
            "Descartar el abono deja el riego y el drenaje como causas principales.",
          ),
          VIGILAR(
            "Si el amarilleamiento avanza desde abajo, el exceso de agua gana peso.",
          ),
        ]),
        cards: leafCards,
      };
    }

    return {
      ...base,
      species: base.species,
      esencia:
        "Clorosis internerveal por exceso de sales: el amarilleamiento aparece entre los nervios y los bordes se secan.",
      terms: [
        {
          word: "clorosis internerveal",
          plain: "amarilleamiento entre los nervios",
          def: "La hoja pierde verde entre los nervios, que siguen oscuros.",
        },
      ],
      actions: [
        "Riega hasta que salga agua por el drenaje",
        "Suspende el abono 3 semanas",
        "Usa agua reposada 24 h",
      ],
      params: [
        { label: "Luz", value: "Indirecta" },
        { label: "Agua", value: waterLabel },
        { label: "Abono", value: "Suspender" },
        { label: "Drenaje", value: drainageLabel },
      ],
      sections: withSince([
        POR_QUE(
          "El exceso de fertilizante acumula sales y bloquea la absorción de magnesio.",
        ),
        VIGILAR(
          "Si el nervio central también amarillea, revisa el drenaje antes de abonar.",
        ),
      ]),
      cards: leafCards,
    };
  }

  if (/cuid/.test(t) || (careFor(base.species) && /luz|riego|regar|necesita/.test(t))) {
    return careContent(brief.plant || base.species, brief);
  }

  if (/riego|agua|regar|humedad/.test(t)) {
    return {
      ...base,
      species: base.species,
      esencia:
        "Riego por peso, no por calendario: levanta la maceta y riega cuando haya perdido un tercio de su peso.",
      terms: [],
      actions: [
        "Pesa la maceta antes y después de regar",
        "Riega al atardecer",
        "Vacía el plato 10 minutos después",
      ],
      params: [
        { label: "Frecuencia", value: "Según peso" },
        { label: "Agua", value: "Reposada" },
        { label: "Drenaje", value: "Obligatorio" },
      ],
      sections: [
        POR_QUE(
          "La superficie seca no indica que el centro del cepellón esté seco.",
        ),
        VIGILAR("El agua estancada en el plato pudre la raíz en una semana."),
      ],
      cards: [
        card("supuesto", "La maceta tiene plato", { confidence: "media" }),
        card("supuesto", "El sustrato es universal con perlita", {
          confidence: "media",
        }),
      ],
    };
  }

  if (/trasplant|maceta|sustrato|tierra/.test(t)) {
    return {
      ...base,
      milestones: ["Preparación", "Trasplante", "Cierre"],
      species: base.species,
      esencia:
        "Trasplanta a una maceta de 2 cm más de diámetro, no más: un contenedor grande retiene agua y pudre la raíz.",
      terms: [],
      actions: [
        "Riega 24 h antes",
        "Extrae el cepellón entero",
        "No aprietes el sustrato",
        "Riega y deja sombra 3 días",
      ],
      params: [
        { label: "Maceta", value: "+2 cm" },
        { label: "Época", value: "Primavera" },
        { label: "Sustrato", value: "Suelto" },
      ],
      sections: [
        {
          title: "Cómo se hace",
          body: "1. Prepara maceta y sustrato. 2. Sujeta la planta por la base. 3. Invierte y extrae el cepellón. 4. Peina las raíces exteriores. 5. Centra y rellena sin apretar. 6. Riega hasta que drene.",
        },
        VIGILAR("No abones hasta cuatro semanas después."),
      ],
      cards: [
        card("supuesto", "La maceta nueva tiene drenaje", {
          confidence: "alta",
        }),
        card("supuesto", "La maceta actual mide 14 cm", {
          confidence: "media",
        }),
      ],
    };
  }

  if (/pod|bonsái|bonsai|alambr|abon/.test(t)) {
    return {
      ...base,
      species: base.species,
      esencia:
        "Poda de formación en primavera: corta sobre dos hojas y sella el muñón; el árbol responde con dos brotes.",
      terms: [
        {
          word: "muñón",
          plain: "trozo de rama que queda tras el corte",
          def: "La parte de rama que permanece y se seca si no se sella.",
        },
      ],
      actions: [
        "Desinfecta la tijera",
        "Corta 2 mm sobre el nudo",
        "Sella el corte",
      ],
      params: [
        { label: "Época", value: "Primavera" },
        { label: "Corte", value: "2 mm" },
        { label: "Abono", value: "Suspender 4 semanas" },
      ],
      sections: [
        POR_QUE("El olmo chino brota con fuerza y tolera bien la poda apical."),
        VIGILAR("Si el corte llora savia, espera antes de sellar."),
      ],
      cards: [
        card("supuesto", "El árbol está en una maceta de 18 cm", {
          confidence: "media",
        }),
        card("supuesto", "Está en crecimiento activo", { confidence: "alta" }),
      ],
    };
  }

  return {
    ...base,
    species: base.species,
    esencia:
      "Para afinar la respuesta necesito dos datos: dónde está la planta y qué ha cambiado en la última semana.",
    terms: [],
    actions: [
      "Indica orientación y horas de luz",
      "Describe el cambio observado",
    ],
    params: [
      { label: "Luz", value: "Por confirmar" },
      { label: "Agua", value: "Por confirmar" },
    ],
    sections: [
      POR_QUE(
        "Sin esos dos datos cualquier diagnóstico es una suposición disfrazada de certeza.",
      ),
    ],
    cards: [
      card("supuesto", "La planta está en interior", { confidence: "baja" }),
      card("supuesto", "El cambio empezó hace menos de una semana", {
        confidence: "baja",
      }),
    ],
  };
}
