// Cuidados por planta para la tarea «Conocer sus cuidados».
import { FLOWERS, HERBS, LOW_LIGHT, SAFE, SAFE_SUN, SUN } from "../data/candidates";
import { PLANTAS_ID } from "./identificar";
// Cada ficha dice luz, riego, tierra y maceta, y el porqué de cada uno, en palabras simples.

export interface CareProfile {
  title: string;
  esencia: string;
  luz: string;
  riego: string;
  tierra: string;
  maceta: string;
  mascotas: "Segura" | "Tóxica" | "Por confirmar";
  /** El porqué de cada dato, en el mismo orden que los datos de cuidado. */
  porQue: { luz: string; riego: string; tierra: string; maceta: string; mascotas: string };
  actions: string[];
  vigilar: string;
}

const CARE: Record<string, CareProfile> = {
  "Epipremnum aureum": {
    title: "Cuidados del potos",
    esencia:
      "El potos necesita luz sin sol directo y riego cuando la tierra se seque arriba. Es de las plantas más fáciles.",
    luz: "Indirecta, tolera poca",
    riego: "Cada 7 a 10 días",
    tierra: "Suelta",
    maceta: "Con agujeros abajo",
    mascotas: "Tóxica",
    porQue: {
      luz: "Necesita luz indirecta porque el sol directo le quema las hojas.",
      riego: "Riega cuando los primeros 2 cm de tierra estén secos, porque con la tierra siempre mojada las raíces se pudren.",
      tierra: "La tierra suelta deja pasar el agua y el aire hasta las raíces.",
      maceta: "La maceta necesita agujeros para que salga el agua que sobra.",
      mascotas: "Es tóxica si un gato o un perro muerde sus hojas, así que conviene colgarla fuera de su alcance.",
    },
    actions: [
      "Ponla cerca de una ventana donde no le dé el sol directo",
      "Toca la tierra antes de regar y riega solo si está seca arriba",
      "Vacía el plato 10 minutos después de regar",
    ],
    vigilar: "Si las hojas se ponen amarillas y blandas, estás regando de más.",
  },
  "Monstera deliciosa": {
    title: "Cuidados de la monstera",
    esencia:
      "La monstera necesita mucha luz sin sol directo y riego cuando la mitad de la tierra esté seca. Con buena luz le salen las hojas grandes con agujeros.",
    luz: "Mucha, sin sol directo",
    riego: "Cada 7 a 10 días",
    tierra: "Suelta, con trozos de corteza",
    maceta: "Con agujeros y un palo para trepar",
    mascotas: "Tóxica",
    porQue: {
      luz: "Con mucha luz indirecta salen hojas grandes con agujeros; con poca luz salen pequeñas y enteras.",
      riego: "Riega cuando la mitad de arriba de la tierra esté seca, porque sus raíces se pudren si siempre están mojadas.",
      tierra: "Los trozos de corteza dejan pasar el aire hasta las raíces.",
      maceta: "Un palo le sirve para trepar, como hace en la naturaleza, y así crece más derecha.",
      mascotas: "Es tóxica si un gato o un perro muerde sus hojas.",
    },
    actions: [
      "Ubícala a uno o dos metros de una ventana luminosa",
      "Riega a fondo y espera a que se seque la mitad de la tierra",
      "Limpia el polvo de las hojas con un paño húmedo cada mes",
    ],
    vigilar: "Si las hojas nuevas salen sin agujeros, le falta luz.",
  },
  "Monstera adansonii": {
    title: "Cuidados de la monstera adansonii",
    esencia:
      "La adansonii necesita luz sin sol directo y riego cuando la tierra se seque arriba. Puede crecer colgando o trepando por un palo.",
    luz: "Indirecta",
    riego: "Cada 7 días",
    tierra: "Suelta, con trozos de corteza",
    maceta: "Con agujeros, colgada o con palo",
    mascotas: "Tóxica",
    porQue: {
      luz: "El sol directo quema sus hojas finas, por eso necesita luz indirecta.",
      riego: "Riega cuando los primeros 2 cm de tierra estén secos, porque el exceso de agua pudre sus raíces.",
      tierra: "La corteza mantiene la tierra suelta y con aire.",
      maceta: "Colgada o con un palo, sus tallos largos no se quiebran.",
      mascotas: "Es tóxica si un gato o un perro muerde sus hojas.",
    },
    actions: [
      "Ponla cerca de una ventana sin sol directo",
      "Riega cuando la tierra esté seca arriba",
      "Guía sus tallos por un palo o déjalos colgar",
    ],
    vigilar: "Si los bordes de las hojas se secan, el aire de la casa está muy seco.",
  },
  "Thaumatophyllum bipinnatifidum": {
    title: "Cuidados del filodendro selloum",
    esencia:
      "El filodendro selloum necesita mucha luz sin sol fuerte y espacio, porque crece hacia los lados. Se riega cuando la tierra se seca arriba.",
    luz: "Mucha, sin sol fuerte",
    riego: "Cada 7 días",
    tierra: "Suelta",
    maceta: "Grande y con agujeros",
    mascotas: "Tóxica",
    porQue: {
      luz: "Con mucha luz sus hojas crecen grandes y recortadas; el sol fuerte del mediodía las quema.",
      riego: "Riega cuando los primeros 3 cm de tierra estén secos, porque no le gusta estar encharcada.",
      tierra: "La tierra suelta deja respirar a las raíces.",
      maceta: "Necesita una maceta grande porque es una planta pesada y ancha.",
      mascotas: "Es tóxica si un gato o un perro muerde sus hojas.",
    },
    actions: [
      "Déjale espacio a los lados, porque sus hojas se abren mucho",
      "Riega cuando la tierra esté seca arriba",
      "Gira la maceta cada mes para que crezca pareja",
    ],
    vigilar: "Si las hojas de abajo se ponen amarillas de a una, es normal; si son muchas, riega menos.",
  },
  "Dracaena trifasciata": {
    title: "Cuidados de la sansevieria",
    esencia:
      "La sansevieria aguanta casi cualquier luz y se riega poco, cada 2 o 3 semanas. Lo que más la daña es el exceso de agua.",
    luz: "Poca o mucha, sin problema",
    riego: "Cada 2 a 3 semanas",
    tierra: "Para cactus, que seque rápido",
    maceta: "Pesada y con agujeros",
    mascotas: "Tóxica",
    porQue: {
      luz: "Aguanta poca luz y también sol suave, por eso sirve para casi cualquier rincón.",
      riego: "Guarda agua en sus hojas, así que se riega poco.",
      tierra: "La tierra para cactus se seca rápido y evita que las raíces se pudran.",
      maceta: "Una maceta pesada evita que se caiga, porque sus hojas son altas.",
      mascotas: "Puede causar vómitos si un gato o un perro la muerde.",
    },
    actions: [
      "Riega solo cuando la tierra esté seca del todo",
      "En invierno riega una vez al mes",
      "Gira la maceta cada mes para que crezca derecha",
    ],
    vigilar: "Si la base de las hojas se pone blanda, riega menos.",
  },
  "Calathea orbifolia": {
    title: "Cuidados de la calathea",
    esencia:
      "La calathea necesita luz suave, tierra un poco húmeda siempre y aire húmedo. Es más delicada que otras plantas de interior.",
    luz: "Indirecta suave",
    riego: "Cada 5 a 7 días",
    tierra: "Que guarde algo de humedad",
    maceta: "Con agujeros abajo",
    mascotas: "Segura",
    porQue: {
      luz: "El sol directo le quema y decolora las hojas, por eso necesita luz suave.",
      riego: "Le gusta la tierra un poco húmeda; si se seca, los bordes de las hojas se ponen marrones.",
      tierra: "La tierra debe guardar algo de humedad, pero sin quedar encharcada.",
      maceta: "La maceta necesita agujeros para que salga el agua que sobra. Ponla lejos de estufas y del aire acondicionado, porque necesita aire húmedo.",
      mascotas: "Es segura para gatos y perros.",
    },
    actions: [
      "Riega con agua que haya reposado un día",
      "Pon debajo un plato con piedras y agua para dar humedad",
      "Aléjala de estufas y corrientes de aire",
    ],
    vigilar: "Si las hojas se enrollan, le falta agua o el aire está muy seco.",
  },
  "Anthurium andraeanum": {
    title: "Cuidados del anturio",
    esencia:
      "El anturio necesita mucha luz sin sol directo y riego cuando la tierra se seque arriba. Con buena luz da más flores.",
    luz: "Mucha, sin sol directo",
    riego: "Cada 5 a 7 días",
    tierra: "Muy suelta, con corteza",
    maceta: "Con agujeros, justa para sus raíces",
    mascotas: "Tóxica",
    porQue: {
      luz: "Con buena luz indirecta da más flores; el sol directo le quema las hojas.",
      riego: "Riega cuando la parte de arriba de la tierra esté seca.",
      tierra: "Sus raíces necesitan aire, por eso la tierra debe ser muy suelta.",
      maceta: "En una maceta justa florece más que en una grande.",
      mascotas: "Es tóxico si un gato o un perro lo muerde.",
    },
    actions: [
      "Ponlo cerca de una ventana luminosa sin sol directo",
      "Riega cuando los primeros 2 cm de tierra estén secos",
      "Corta las flores secas desde abajo",
    ],
    vigilar: "Si deja de dar flores, necesita más luz.",
  },
  "Nephrolepis exaltata": {
    title: "Cuidados del helecho",
    esencia:
      "El helecho necesita luz sin sol directo y tierra que nunca se seque del todo. Pierde hojas si el aire está muy seco.",
    luz: "Indirecta",
    riego: "Cada 3 a 5 días",
    tierra: "Siempre algo húmeda",
    maceta: "Con agujeros, mejor colgada",
    mascotas: "Segura",
    porQue: {
      luz: "Con sol directo sus hojas se secan; con luz indirecta se mantiene verde.",
      riego: "Su tierra no debe secarse del todo, porque pierde hojas muy rápido.",
      tierra: "Necesita tierra que guarde humedad, pero que deje salir el agua que sobra.",
      maceta: "Colgado, sus hojas caen sin doblarse.",
      mascotas: "Es seguro para gatos y perros.",
    },
    actions: [
      "Toca la tierra cada dos o tres días y riega si está seca",
      "Rocía las hojas con agua cuando el aire esté seco",
      "Corta las hojas secas desde abajo",
    ],
    vigilar: "Si se caen muchas hojitas, el aire está muy seco.",
  },
  "Chlorophytum comosum": {
    title: "Cuidados de la cinta",
    esencia:
      "La cinta es muy fácil: aguanta poca luz y se riega una vez por semana. Es segura para mascotas.",
    luz: "Indirecta, tolera poca",
    riego: "Cada semana",
    tierra: "Común y suelta",
    maceta: "Con agujeros, puede ir colgada",
    mascotas: "Segura",
    porQue: {
      luz: "Crece bien con luz indirecta y aguanta rincones con poca luz.",
      riego: "Sus raíces gruesas guardan agua, así que basta con regar cuando la tierra esté seca arriba.",
      tierra: "Una tierra común y suelta es suficiente.",
      maceta: "Colgada, las plantitas nuevas que le salen caen y se pueden plantar aparte.",
      mascotas: "Es segura para gatos y perros.",
    },
    actions: [
      "Riega una vez por semana",
      "Corta las puntas secas con una tijera limpia",
      "Planta en otra maceta las plantitas nuevas que le salen",
    ],
    vigilar: "Si las puntas se ponen marrones, el agua puede tener mucho cloro.",
  },
  Phalaenopsis: {
    title: "Cuidados de la orquídea",
    esencia:
      "La orquídea necesita mucha luz sin sol directo y se riega sumergiendo la maceta. No va en tierra común, sino en corteza.",
    luz: "Mucha, sin sol directo",
    riego: "Cada 7 a 10 días",
    tierra: "Corteza, no tierra común",
    maceta: "Transparente y con agujeros",
    mascotas: "Segura",
    porQue: {
      luz: "Necesita mucha luz, pero el sol directo quema sus hojas.",
      riego: "Se riega sumergiendo la maceta 10 minutos y dejándola escurrir, para que las raíces tomen agua sin quedar mojadas.",
      tierra: "En la naturaleza sus raíces viven pegadas a los árboles, por eso necesitan corteza.",
      maceta: "En una maceta transparente se ve si las raíces están verdes, con agua, o plateadas, sin agua.",
      mascotas: "Es segura para gatos y perros.",
    },
    actions: [
      "Sumerge la maceta en agua 10 minutos cuando las raíces se vean plateadas",
      "Deja escurrir bien antes de devolverla a su lugar",
      "No cortes las raíces que salen por fuera de la maceta",
    ],
    vigilar: "Si las hojas se arrugan, le falta agua.",
  },
};

/** Cuidados generales cuando no se sabe qué planta es. */
const GENERIC: CareProfile = {
  title: "Cuidados básicos de tu planta",
  esencia:
    "Como no sé qué planta es, te doy los cuidados que sirven para la mayoría de plantas de interior. Si me dices su nombre o cómo son sus hojas, te los doy exactos.",
  luz: "Indirecta",
  riego: "Cuando la tierra esté seca arriba",
  tierra: "Suelta",
  maceta: "Con agujeros abajo",
  mascotas: "Por confirmar",
  porQue: {
    luz: "Casi todas las plantas de interior prefieren luz sin sol directo, porque el sol fuerte quema las hojas.",
    riego: "Regar solo cuando la tierra está seca arriba evita que las raíces se pudran.",
    tierra: "La tierra suelta deja pasar el agua y el aire hasta las raíces.",
    maceta: "La maceta necesita agujeros para que salga el agua que sobra.",
    mascotas: "No sé qué planta es, así que no puedo decir si es tóxica. Dime su nombre para revisarlo.",
  },
  actions: [
    "Ponla cerca de una ventana donde no le dé el sol directo",
    "Toca la tierra antes de regar y riega solo si está seca arriba",
    "Dime su nombre o cómo son sus hojas para darte cuidados exactos",
  ],
  vigilar: "Si tienes gato o perro, confirma si la planta es tóxica antes de dejarla a su alcance.",
};

/**
 * Lo que pide la subtarea 4.3 además de luz, riego, tierra y maceta:
 * cómo saber cuándo regar, el abono (si necesita y cada cuánto) y los cambios según la estación.
 */
export interface CareExtra {
  cuandoRegar: string;
  abono: string;
  abonoPorQue: string;
  invierno: string;
  verano: string;
}

const DEDO = "Mete un dedo en la tierra: si los primeros 2 cm están secos, riega";
const MENSUAL = "Una vez al mes en primavera y verano";
const MENSUAL_PQ =
  "En primavera y verano crece y usa más alimento. En invierno casi no crece, y el abono que no usa se junta y quema las raíces.";

const EXTRA: Record<string, CareExtra> = {
  "Epipremnum aureum": { cuandoRegar: DEDO, abono: MENSUAL, abonoPorQue: MENSUAL_PQ, invierno: "Riégala más o menos la mitad de seguido y no la abones.", verano: "Si hace calor, riégala un poco más seguido y abónala una vez al mes." },
  "Monstera deliciosa": { cuandoRegar: "Mete un dedo hasta la mitad de la tierra: si está seca, riega", abono: MENSUAL, abonoPorQue: MENSUAL_PQ, invierno: "Riégala cada dos semanas y no la abones.", verano: "Es cuando más crece: riégala cada semana y abónala una vez al mes." },
  "Monstera adansonii": { cuandoRegar: DEDO, abono: MENSUAL, abonoPorQue: MENSUAL_PQ, invierno: "Riégala cada 10 a 14 días y no la abones.", verano: "Riégala cada semana y abónala una vez al mes." },
  "Thaumatophyllum bipinnatifidum": { cuandoRegar: "Mete un dedo en la tierra: si los primeros 3 cm están secos, riega", abono: MENSUAL, abonoPorQue: MENSUAL_PQ, invierno: "Riégala cada dos semanas y no la abones.", verano: "Riégala cada semana y protégela del sol del mediodía." },
  "Dracaena trifasciata": { cuandoRegar: "Riega solo cuando toda la tierra esté seca", abono: "Dos o tres veces al año, en primavera y verano", abonoPorQue: "Crece lento y necesita poco alimento. El abono de más le daña las raíces.", invierno: "Riégala una vez al mes.", verano: "Riégala cada dos o tres semanas." },
  "Calathea orbifolia": { cuandoRegar: "Toca la tierra: debe estar apenas húmeda, nunca seca del todo", abono: "Una vez al mes en primavera y verano, con la mitad de abono", abonoPorQue: "Sus raíces son delicadas, y el abono fuerte le quema las puntas de las hojas.", invierno: "Riégala un poco menos y aléjala de la calefacción, que seca el aire.", verano: "Riégala más seguido y pon un plato con piedras y agua cerca, para que el aire no esté seco." },
  "Anthurium andraeanum": { cuandoRegar: DEDO, abono: "Cada dos semanas en primavera y verano", abonoPorQue: "El abono le da fuerza para sacar flores nuevas.", invierno: "Riégalo cada 10 días y no lo abones.", verano: "Riégalo cada 5 días y abónalo cada dos semanas." },
  "Nephrolepis exaltata": { cuandoRegar: "Toca la tierra: si arriba está apenas húmeda, riega", abono: "Una vez al mes en primavera y verano, con la mitad de abono", abonoPorQue: "Crece rápido en primavera y verano, pero sus raíces finas se queman con abono fuerte.", invierno: "Riégalo cada semana y aléjalo de la calefacción.", verano: "Riégalo cada 3 días y rocía sus hojas con agua." },
  "Chlorophytum comosum": { cuandoRegar: DEDO, abono: MENSUAL, abonoPorQue: "Con alimento saca más plantitas nuevas. En invierno casi no crece y no lo necesita.", invierno: "Riégala cada 10 a 14 días.", verano: "Riégala cada semana." },
  Phalaenopsis: { cuandoRegar: "Riega cuando las raíces se vean plateadas y no verdes", abono: "Cada dos semanas, con abono para orquídeas", abonoPorQue: "Sus raíces casi no tienen tierra de donde sacar alimento, por eso usa un abono especial y suave.", invierno: "Riégala cada dos semanas.", verano: "Riégala cada semana." },
};

const EXTRA_GENERAL: CareExtra = {
  cuandoRegar: DEDO,
  abono: MENSUAL,
  abonoPorQue: MENSUAL_PQ,
  invierno: "Riégala menos y no la abones, porque casi no crece.",
  verano: "Si hace calor, riégala un poco más seguido.",
};

/** Artículo de cada planta para los títulos («Cuidados de la peperomia»). */
const ARTICULO: Record<string, string> = {
  "Peperomia obtusifolia": "la", "Chamaedorea elegans": "la", "Zamioculcas zamiifolia": "la",
  "Echinopsis chamaecereus": "el", "Aloe vera": "el", "Lavandula angustifolia": "la",
  "Saintpaulia ionantha": "la", "Haworthia fasciata": "la", "Echeveria elegans": "la",
  "Sempervivum tectorum": "la", "Ocimum basilicum": "la", "Mentha spicata": "la",
  "Salvia rosmarinus": "el", "Crassula ovata": "el", "Spathiphyllum wallisii": "el",
  "Philodendron hederaceum": "el",
};

/**
 * Plantas sin ficha completa (por ejemplo, las que salen al escoger): su ficha se arma con lo
 * que ya se sabe de ella (luz, riego, tamaño y mascotas). Así nunca se dice «no sé qué planta es»
 * de una planta que la interfaz sí conoce.
 */
function careFromData(species: string): CareProfile | null {
  const c = [...LOW_LIGHT, ...SAFE, ...SUN, ...FLOWERS, ...SAFE_SUN, ...HERBS].find((x) => x.scientific === species);
  const id = PLANTAS_ID.find((x) => x.scientific === species);
  if (!c && !id) return null;
  const name = c?.name ?? id!.name;
  const nombre = /^[A-Z]{2}/.test(name) ? name : name.toLowerCase();
  const art = ARTICULO[species] ?? (id?.una.startsWith("un ") ? "el" : "la");
  const luz = c?.light ?? id!.light;
  const riego = c?.water ?? id!.water;
  const pets = c?.pets ?? id!.pets;
  const sol = /sol/i.test(luz) && !/sin sol/i.test(luz);
  return {
    title: `Cuidados de ${art} ${nombre}`,
    esencia: `${art === "el" ? "El" : "La"} ${nombre} necesita luz ${luz.toLowerCase()} y riego ${riego.toLowerCase()}.${c ? ` ${c.fit}.` : ""}`,
    luz,
    riego,
    tierra: /sol/i.test(luz) && /3 semanas|15|2-3 semanas/.test(riego) ? "Suelta y arenosa" : "Suelta",
    maceta: "Con agujeros abajo",
    mascotas: pets === "segura" ? "Segura" : pets === "toxica" ? "Tóxica" : "Por confirmar",
    porQue: {
      luz: sol
        ? "Es una planta de sol: con poca luz crece débil, estirada y pierde color."
        : "El sol directo le quema las hojas, y con muy poca luz crece débil.",
      riego: "Regar solo cuando la tierra está seca arriba evita que las raíces se pudran.",
      tierra: "La tierra suelta deja pasar el agua y el aire hasta las raíces.",
      maceta: "La maceta necesita agujeros para que salga el agua que sobra.",
      mascotas:
        pets === "segura"
          ? "Es segura para gatos y perros, aunque es mejor que no se la coman."
          : pets === "toxica"
            ? "Es tóxica si un gato o un perro muerde sus hojas; ponla fuera de su alcance."
            : "Puede caerle mal a una mascota si come mucho; mejor ponla fuera de su alcance.",
    },
    actions: [
      sol ? "Ponla donde le dé sol directo varias horas" : "Ponla cerca de una ventana donde no le dé el sol directo",
      `Riégala ${riego.toLowerCase()}, cuando la tierra esté seca arriba`,
      "Vacía el plato 10 minutos después de regar",
    ],
    vigilar: "Si las hojas se ponen amarillas y blandas, estás regando de más. Si se arrugan, le falta agua.",
  };
}

/** Ficha de cuidados de una especie, o null si no la conocemos. */
export function careFor(species: string): CareProfile | null {
  return CARE[species] ?? careFromData(species);
}

export function careOrGeneric(species: string): CareProfile {
  return careFor(species) ?? GENERIC;
}

export function careExtra(species: string): CareExtra {
  return EXTRA[species] ?? EXTRA_GENERAL;
}

/** Cada cuántos días se riega, leído del dato de riego («Cada 7 a 10 días», «Cada 2 a 3 semanas»). */
export function diasDeRiego(p: CareProfile): [number, number] {
  const nums = (p.riego.match(/\d+/g) ?? []).map(Number);
  const factor = /semana/.test(p.riego) ? 7 : 1;
  if (!nums.length) return /semana/.test(p.riego) ? [7, 7] : [7, 10];
  return [nums[0] * factor, (nums[1] ?? nums[0]) * factor];
}


/** Datos de cuidado para mostrar como parámetros. */
export function careParams(p: CareProfile) {
  return [
    { label: "Luz", value: p.luz },
    { label: "Riego", value: p.riego },
    { label: "Tierra", value: p.tierra },
    { label: "Maceta", value: p.maceta },
    { label: "Mascotas", value: p.mascotas },
  ];
}

/** Datos de cuidado completos de la tarea 4: los de siempre más cuándo regar y el abono. */
export function careParamsFull(p: CareProfile, species: string) {
  const e = careExtra(species);
  const base = careParams(p);
  return [
    base[0],
    base[1],
    { label: "Cuándo regar", value: e.cuandoRegar },
    base[2],
    base[3],
    { label: "Abono", value: e.abono },
    base[4],
  ];
}
