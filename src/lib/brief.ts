import type { Brief } from '#lib/types';

export type BriefGoal = NonNullable<Brief['goal']>;
export type BriefField = Exclude<keyof Brief, never>;
export type BriefTarget = BriefField | 'symptom';

export interface BriefOption {
  label: string;
  value: string;
  hint?: string;
}

export interface BriefQuestion {
  id: string;
  target: BriefTarget;
  title: string;
  help: string;
  chip: string;
  options: BriefOption[];
  /** Lo que la IA asumirá si el usuario no responde. */
  assumption: string;
  /** Qué cambia en la respuesta si la suposición es falsa. */
  detail: string;
}

/** Deduce la intención sin preguntarla cuando el mensaje ya la dice. */
export function inferGoal(input: string): BriefGoal | '' {
  const t = input.toLowerCase();
  if (/no s[ée] qu[ée] le pasa|no s[ée] qu[ée] pedir/.test(t)) return 'diagnosticar';
  if (/identificar|qu[ée] planta es|c[óo]mo se llama|reconocer|especie/.test(t)) {
    return 'identificar';
  }
  if (/elegir|escoger|qu[ée] planta|recomiend|opciones|busco una planta|quiero una planta|planta para/.test(t)) {
    return 'elegir';
  }
  if (/amarill|mancha|enroll|seca|seco|plaga|bicho|pulg|ara[ñn]a|pudr|marchit|no crece|se cae|telara/.test(t)) {
    return 'diagnosticar';
  }
  if (/cuidar|riego|regar|abono|fertiliz|trasplant|poda|luz|humedad/.test(t)) return 'cuidar';
  return '';
}

/** Lee los datos que el usuario ya escribió para no volver a preguntarlos. */
export function detectBrief(input: string): Partial<Brief> {
  const t = input.toLowerCase();
  const out: Partial<Brief> = {};

  if (/sin sol directo|no le da el sol|nada de sol/.test(t)) out.light = 'poca';
  else if (/sol directo|mucho sol|pleno sol|sol de (la )?(mañana|tarde)/.test(t)) out.light = 'sol';
  else if (/poca luz|sombra|sin sol|ventana norte|orientaci[óo]n norte/.test(t)) out.light = 'poca';
  else if (/luz indirecta|semisombra|junto a (la )?ventana|ventana/.test(t)) out.light = 'indirecta';

  if (/cada (2|dos) semanas|quincenal|poco riego|riego espaciado|casi no riego/.test(t)) out.water = 'bajo';
  else if (/cada (7|8|9|10|siete|ocho|nueve|diez) d|una vez a la semana|semanal/.test(t)) out.water = 'medio';
  else if (/cada (3|4|5|tres|cuatro|cinco) d|todos los d|riego abundante|mucho riego/.test(t)) out.water = 'alto';

  if (/no drena|sin (orificio|agujero)|no tiene (orificio|agujero)/.test(t)) out.drainage = 'no';
  else if (/drena|orificio|agujero/.test(t)) out.drainage = 'si';

  if (/no (tengo|hay) mascotas|sin mascotas/.test(t)) out.pets = 'sin_mascotas';
  else if (/gato|perro|mascota|niñ/.test(t)) out.pets = 'mascotas';

  if (/poco espacio|pequeñ|escritorio|estante|balc[óo]n/.test(t)) out.space = 'pequeno';
  else if (/espacio amplio|sal[óo]n|terraza|patio/.test(t)) out.space = 'amplio';

  const planta = PLANTAS_CUIDADO.find((p) => p.re.test(t));
  if (planta) out.plant = planta.valor;

  if (/ya la (estoy )?cuid|desde hace/.test(t)) out.caring = 'si';
  else if (/reci[ée]n (llega|la compr)/.test(t)) out.caring = 'no';

  if (/regal/.test(t)) out.purpose = 'regalar';
  else if (/cocin|\bté\b|hierba|arom[áa]tica/.test(t)) out.purpose = 'cocinar';
  else if (/decor/.test(t)) out.purpose = 'decorar';

  if (/con flor|que tenga flor|que d[ée] flor/.test(t)) out.flowers = 'si';
  else if (/solo hojas|sin flor|basta con hojas/.test(t)) out.flowers = 'no';

  if (/hace (una|1) semana|menos de una semana|desde (ayer|hace poco)|empez[óo] (esta|la) semana/.test(t)) {
    out.since = 'menos_semana';
  } else if (/hace (dos|2|tres|3) semanas|un par de semanas/.test(t)) out.since = 'semanas';
  else if (/hace (un|1) mes|meses|desde hace tiempo/.test(t)) out.since = 'meses';

  if (/abon|fertiliz/.test(t)) out.recent = 'abono';
  else if (/trasplant|cambi[ée] de maceta|cambio de maceta/.test(t)) out.recent = 'trasplante';
  else if (/no (la )?he (abonado|trasplantado)|sin abono|sin trasplant/.test(t)) out.recent = 'nada';

  return out;
}

export function hasSymptom(input: string): boolean {
  return /amarill|mancha|enroll|seca|seco|borde|plaga|bicho|pulg|ara[ñn]a|pudr|marchit|ca[íi]d|no crece|telara|punto/.test(
    input.toLowerCase()
  );
}

const GOAL: BriefQuestion = {
  id: 'goal',
  target: 'goal',
  title: '¿Qué te sería más útil?',
  help: 'Con esto decido si la respuesta debe diagnosticar, cuidar o comparar plantas.',
  chip: 'Objetivo',
  options: [
    { label: 'Saber qué le pasa', value: 'diagnosticar', hint: 'Diagnóstico' },
    { label: 'Identificar una planta', value: 'identificar', hint: 'Rasgos' },
    { label: 'Aprender a cuidarla', value: 'cuidar', hint: 'Cuidados' },
    { label: 'Escoger una planta', value: 'elegir', hint: 'Comparar' }
  ],
  assumption: 'Quieres saber qué le pasa a la planta.',
  detail: 'Si buscabas cuidados o una recomendación, el enfoque de la respuesta cambia.'
};

const SYMPTOM: BriefQuestion = {
  id: 'symptom',
  target: 'symptom',
  title: '¿Qué ves en la planta?',
  help: 'Un síntoma concreto cambia el diagnóstico. Si no ves nada raro, también sirve.',
  chip: 'Síntoma',
  options: [
    { label: 'Hojas amarillas', value: 'amarillas' },
    { label: 'Manchas o bordes secos', value: 'manchas' },
    { label: 'Hojas enrolladas o caídas', value: 'enrolladas' },
    { label: 'Bichos o telarañas', value: 'bichos' },
    { label: 'No veo nada raro', value: 'nada' }
  ],
  assumption: 'No hay un síntoma visible; la planta solo no crece como esperabas.',
  detail: 'Si hay un síntoma concreto, el diagnóstico puede ser mucho más específico.'
};

const SINCE: BriefQuestion = {
  id: 'since',
  target: 'since',
  title: '¿Desde cuándo lo notas?',
  help: 'Si empezó esta semana busco un cambio reciente; si lleva meses, miro el cuidado de fondo.',
  chip: 'Desde cuándo',
  options: [
    { label: 'Menos de una semana', value: 'menos_semana' },
    { label: 'Dos o tres semanas', value: 'semanas' },
    { label: 'Más de un mes', value: 'meses', hint: 'Puede ser crónico' }
  ],
  assumption: 'El síntoma empezó hace menos de una semana.',
  detail: 'Si lleva más tiempo, el daño puede ser crónico y el tratamiento cambia.'
};

const DRAINAGE: BriefQuestion = {
  id: 'drainage',
  target: 'drainage',
  title: '¿La maceta tiene agujeros?',
  help: 'Si no drena, el agua se queda en el fondo y el diagnóstico cambia.',
  chip: 'Drenaje',
  options: [
    { label: 'Sí, drena', value: 'si' },
    { label: 'No tiene', value: 'no', hint: 'El agua se estanca' }
  ],
  assumption: 'La maceta tiene orificio de drenaje.',
  detail: 'Si no drena, el exceso de agua pudre la raíz y el amarilleamiento no se detiene.'
};

const WATER: BriefQuestion = {
  id: 'water',
  target: 'water',
  title: '¿Cada cuánto la riegas?',
  help: 'El riego es la causa más común de hojas amarillas y raíces podridas.',
  chip: 'Riego',
  options: [
    { label: 'Cada 3-5 días', value: 'alto' },
    { label: 'Cada 7-10 días', value: 'medio' },
    { label: 'Cada 2 semanas o más', value: 'bajo' }
  ],
  assumption: 'La riegas más o menos cada semana.',
  detail: 'Si riegas mucho más o mucho menos, el diagnóstico cambia.'
};

const RECENT: BriefQuestion = {
  id: 'recent',
  target: 'recent',
  title: '¿La has abonado o trasplantado hace poco?',
  help: 'Un abono o un trasplante reciente explica muchos cambios de hoja.',
  chip: 'Abono o trasplante',
  options: [
    { label: 'Aboné', value: 'abono' },
    { label: 'Trasplanté', value: 'trasplante' },
    { label: 'Ninguna', value: 'nada' }
  ],
  assumption: 'No la has abonado ni trasplantado en las últimas semanas.',
  detail: 'El exceso de abono o un trasplante reciente cambian la causa probable.'
};

const LIGHT: BriefQuestion = {
  id: 'light',
  target: 'light',
  title: '¿Cuánta luz recibe?',
  help: 'La luz decide qué plantas sobreviven y cuánto riego necesitan.',
  chip: 'Luz',
  options: [
    { label: 'Sol directo', value: 'sol', hint: 'Varias horas de sol' },
    { label: 'Luz indirecta', value: 'indirecta', hint: 'Junto a una ventana' },
    { label: 'Poca luz', value: 'poca', hint: 'Sombra o interior' }
  ],
  assumption: 'La planta recibe luz indirecta.',
  detail: 'Con sol directo puede quemarse; con poca luz crece lento y consume menos agua.'
};

const PETS: BriefQuestion = {
  id: 'pets',
  target: 'pets',
  title: '¿Hay gatos o perros en casa?',
  help: 'Algunas plantas muy comunes, como el potos, hacen daño si un gato o un perro muerde sus hojas.',
  chip: 'Mascotas',
  options: [
    { label: 'Sí', value: 'mascotas' },
    { label: 'No', value: 'sin_mascotas' }
  ],
  assumption: 'No hay mascotas en casa.',
  detail: 'Si las hay, descarto las plantas tóxicas para gatos y perros.'
};

const SPACE: BriefQuestion = {
  id: 'space',
  target: 'space',
  title: '¿Cuánto sitio hay?',
  help: 'El tamaño cambia qué plantas puedo recomendarte.',
  chip: 'Espacio',
  options: [
    { label: 'Poco', value: 'pequeno', hint: 'Escritorio o estante' },
    { label: 'Amplio', value: 'amplio', hint: 'Suelo o terraza' }
  ],
  assumption: 'Cabe una maceta de hasta 20 cm de diámetro.',
  detail: 'Con poco espacio descarto plantas grandes.'
};

const LEAF_TRAIT: BriefQuestion = {
  id: 'leaf_trait',
  target: 'symptom',
  title: '¿Cómo son sus hojas?',
  help: 'La forma y textura de la hoja descarta la mayoría de confusiones comunes.',
  chip: 'Hojas',
  options: [
    { label: 'Grandes, anchas o con cortes', value: 'hoja_ancha' },
    { label: 'Carnosas o gruesas', value: 'hoja_carnosa', hint: 'Tipo suculenta' },
    { label: 'Alargadas en espada o cinta', value: 'hoja_espada' },
    { label: 'Pequeñas en enredadera o finas', value: 'hoja_fina' }
  ],
  assumption: 'Tiene hojas verdes medianas sin suculencia marcada.',
  detail: 'Si tiene hojas carnosas, en espada o divididas, la familia botánica cambia por completo.'
};

const GROWTH_HABIT: BriefQuestion = {
  id: 'growth_habit',
  target: 'symptom',
  title: '¿Qué porte tiene la planta?',
  help: 'El modo de crecimiento separa especies parecidas de un mismo género.',
  chip: 'Porte',
  options: [
    { label: 'Erguida desde la base', value: 'porte_erguido' },
    { label: 'Colgante o trepadora', value: 'porte_colgante' },
    { label: 'En roseta compacta', value: 'porte_roseta' },
    { label: 'Con tallo o tronco leñoso', value: 'porte_lenoso' }
  ],
  assumption: 'Crece erguida en maceta sin tallo leñoso.',
  detail: 'Un porte colgante, en roseta o leñoso descarta especies erectas.'
};

// Preguntas de «Escoger una planta», en el orden del Plan 1 del análisis de tareas.

const PURPOSE: BriefQuestion = {
  id: 'purpose',
  target: 'purpose',
  title: '¿Para qué quieres la planta?',
  help: 'Una planta para regalar debe ser fácil de cuidar, una para cocinar necesita sol y una para decorar depende de tu espacio.',
  chip: 'Para qué',
  options: [
    { label: 'Decorar mi casa', value: 'decorar' },
    { label: 'Regalarla', value: 'regalar' },
    { label: 'Cocinar o hacer té', value: 'cocinar', hint: 'Hierbas' }
  ],
  assumption: 'La planta es para decorar tu casa.',
  detail: 'Si es para regalar o para cocinar, las opciones cambian.'
};

const SUN: BriefQuestion = {
  id: 'sun',
  target: 'light',
  title: '¿Le llega el sol directo al lugar donde irá?',
  help: 'Si no estás seguro, mira el lugar al mediodía. Si la luz deja una sombra marcada, es sol directo. Si la sombra es borrosa, es luz indirecta.',
  chip: 'Sol',
  options: [
    { label: 'Sí, varias horas', value: 'sol', hint: 'Sombra marcada' },
    { label: 'Solo un rato', value: 'indirecta', hint: 'Por la mañana o la tarde' },
    { label: 'No le llega', value: 'poca', hint: 'Sombra borrosa o nada' }
  ],
  assumption: 'Al lugar no le llega el sol directo.',
  detail: 'Si le llega sol varias horas, las opciones cambian por plantas de sol.'
};

const FLOWERS_Q: BriefQuestion = {
  id: 'flowers',
  target: 'flowers',
  title: '¿Quieres que tenga flores?',
  help: 'Las plantas con flor suelen pedir más luz y más atención que las de solo hojas.',
  chip: 'Flores',
  options: [
    { label: 'Sí, con flores', value: 'si' },
    { label: 'Me basta con hojas', value: 'no' }
  ],
  assumption: 'Le basta con hojas.',
  detail: 'Si quieres flores, te muestro plantas con flor.'
};

// Preguntas de «Conocer sus cuidados», en el orden del Plan 4 del análisis de tareas.

/** Plantas que se ofrecen en «¿Qué planta es?», con cómo se reconocen en un mensaje. */
export const PLANTAS_CUIDADO = [
  { valor: 'Epipremnum aureum', texto: 'Potos', re: /potos/ },
  { valor: 'Monstera deliciosa', texto: 'Monstera', re: /monstera(?! adansonii)/ },
  { valor: 'Dracaena trifasciata', texto: 'Sansevieria', re: /sansevieria/ },
  { valor: 'Chlorophytum comosum', texto: 'Cinta', re: /\bcinta\b|malamadre/ },
  { valor: 'Phalaenopsis', texto: 'Orquídea', re: /orqu[íi]dea|phalaenopsis/ },
  { valor: 'Nephrolepis exaltata', texto: 'Helecho', re: /helecho/ }
];

const PLANT_Q: BriefQuestion = {
  id: 'plant',
  target: 'plant',
  title: '¿Qué planta es?',
  help: 'Cada planta necesita cuidados distintos. Si no sabes cuál es, te ayudo a identificarla primero.',
  chip: 'Planta',
  options: [
    ...PLANTAS_CUIDADO.map((p) => ({ label: p.texto, value: p.valor })),
    { label: 'No sé cuál es', value: 'nose', hint: 'Te ayudo a identificarla' }
  ],
  assumption: 'Es una planta de interior de hojas verdes.',
  detail: 'Si me dices qué planta es, te doy sus cuidados exactos.'
};

const CARING_Q: BriefQuestion = {
  id: 'caring',
  target: 'caring',
  title: '¿Ya la estás cuidando?',
  help: 'Si ya la cuidas, comparo lo que haces con lo que necesita.',
  chip: 'Ya la cuidas',
  options: [
    { label: 'Sí, desde hace un tiempo', value: 'si' },
    { label: 'No, recién llega', value: 'no' }
  ],
  assumption: 'La planta recién llega.',
  detail: 'Si ya la cuidas, puedo decirte qué cambiar.'
};

const WATER_NOW: BriefQuestion = {
  id: 'water_now',
  target: 'water',
  title: '¿Cada cuánto la riegas ahora?',
  help: 'Así veo si tienes que cambiar algo.',
  chip: 'Riego',
  options: [
    { label: 'Cada 3 a 5 días', value: 'alto' },
    { label: 'Cada 7 a 10 días', value: 'medio' },
    { label: 'Cada 2 semanas o más', value: 'bajo' }
  ],
  assumption: 'La riegas más o menos cada semana.',
  detail: 'Si riegas mucho más o mucho menos, te diré qué cambiar.'
};

/** Frases que se escriben en la caja al responder. El mensaje sigue siendo del usuario. */
export const CARE_TEXT = {
  caring: { si: 'Ya la estoy cuidando.', no: 'Recién llega a mi casa.' } as Record<string, string>,
  water: { alto: 'La riego cada 3 a 5 días.', medio: 'La riego cada 7 a 10 días.', bajo: 'La riego cada 2 semanas o más.' } as Record<string, string>
};

// Preguntas de «Identificar una planta», en el orden del Plan 3 del análisis de tareas.

const LABEL_Q: BriefQuestion = {
  id: 'label',
  target: 'label',
  title: '¿Tiene una etiqueta con su nombre?',
  help: 'Mira la maceta o si hay un palito clavado en la tierra. Si dice el nombre, ya casi está.',
  chip: 'Etiqueta',
  options: [
    { label: 'Sí, tiene etiqueta', value: 'si' },
    { label: 'No tiene', value: 'no', hint: 'O no dice el nombre' }
  ],
  assumption: 'La planta no tiene etiqueta.',
  detail: 'Si tiene etiqueta, su nombre resuelve casi todo.'
};

const LEAF_Q: BriefQuestion = {
  id: 'leaf',
  target: 'leaf',
  title: '¿Cómo son sus hojas?',
  help: 'Mira una hoja de cerca. Su forma y su grosor son lo que más ayuda a reconocerla.',
  chip: 'Hojas',
  options: [
    { label: 'Grandes y con agujeros', value: 'agujeros', hint: 'O con cortes' },
    { label: 'Gruesas, como de goma', value: 'gruesas' },
    { label: 'Largas y delgadas', value: 'largas', hint: 'Como cintas' },
    { label: 'En forma de corazón', value: 'corazon' }
  ],
  assumption: 'Tiene hojas verdes medianas.',
  detail: 'Si sus hojas son de otra forma, las plantas posibles cambian.'
};

const GROWTH_Q: BriefQuestion = {
  id: 'growth',
  target: 'growth',
  title: '¿Cómo crece?',
  help: 'Fíjate de dónde salen las hojas y hacia dónde van.',
  chip: 'Cómo crece',
  options: [
    { label: 'Cuelga o trepa', value: 'cuelga' },
    { label: 'Sale derecha de la tierra', value: 'derecha' },
    { label: 'Forma una rosa baja', value: 'roseta', hint: 'Las hojas salen del centro' }
  ],
  assumption: 'Sale derecha de la tierra.',
  detail: 'Si cuelga o forma una rosa, las plantas posibles cambian.'
};

const BLOOM_Q: BriefQuestion = {
  id: 'bloom',
  target: 'bloom',
  title: '¿Tiene flores ahora?',
  help: 'Las flores ayudan mucho a reconocerla. Si no tiene, también sirve.',
  chip: 'Flores',
  options: [
    { label: 'Sí', value: 'si' },
    { label: 'No', value: 'no' }
  ],
  assumption: 'No tiene flores ahora.',
  detail: 'Si tiene flores, las plantas posibles cambian.'
};

// Subtarea 1.2.1: medir el espacio disponible. Antes la IA lo suponía siempre.
const SPACE_Q: BriefQuestion = {
  id: 'space_escoger',
  target: 'space',
  title: '¿Cuánto espacio hay donde irá?',
  help: 'Algunas plantas que se venden pequeñas crecen hasta más de un metro.',
  chip: 'Espacio',
  options: [
    { label: 'Poco', value: 'pequeno', hint: 'Una mesa o un estante' },
    { label: 'Mediano', value: 'mediano', hint: 'Un rincón del piso' },
    { label: 'Mucho', value: 'amplio', hint: 'Un rincón grande o una terraza' }
  ],
  assumption: 'El espacio admite una maceta de hasta 20 cm de diámetro.',
  detail: 'Si tienes más o menos espacio, las opciones cambian.'
};

/**
 * Frase que se agrega a la caja al responder cada pregunta, igual en las tres tareas.
 * Así el mensaje se va armando con las respuestas y sigue siendo del usuario, que lo puede editar.
 */
export const ANSWER_TEXT: Record<string, Record<string, string>> = {
  light: {
    sol: 'Al lugar le llega sol directo varias horas.',
    indirecta: 'Al lugar le llega sol solo un rato.',
    poca: 'Al lugar no le llega el sol.'
  },
  pets: { mascotas: 'Tengo gatos o perros.', sin_mascotas: 'No tengo mascotas.' },
  space: {
    pequeno: 'Tengo poco espacio, como una mesa o un estante.',
    mediano: 'Tengo un rincón mediano en el piso.',
    amplio: 'Tengo bastante espacio.'
  },
  flowers: { si: 'Quiero que tenga flores.', no: 'Me basta con que tenga hojas.' },
  leaf: {
    agujeros: 'Sus hojas son grandes y con agujeros.',
    gruesas: 'Sus hojas son gruesas, como de goma.',
    largas: 'Sus hojas son largas y delgadas.',
    corazon: 'Sus hojas tienen forma de corazón.'
  },
  growth: { cuelga: 'Cuelga o trepa.', derecha: 'Sale derecha de la tierra.', roseta: 'Forma una rosa baja.' },
  bloom: { si: 'Ahora tiene flores.', no: 'Ahora no tiene flores.' }
};

/** Frases que se escriben en la caja al responder si tiene etiqueta. El mensaje sigue siendo del usuario. */
export const LABEL_TEXT: Record<string, string> = {
  si: 'Quiero saber qué planta tengo. Tiene una etiqueta que dice: ',
  no: 'Quiero saber qué planta tengo.'
};

/** Frase que se escribe en la caja al responder para qué es la planta. El mensaje sigue siendo del usuario. */
export const PURPOSE_TEXT: Record<string, string> = {
  decorar: 'Quiero una planta para decorar mi casa.',
  regalar: 'Quiero una planta para regalar.',
  cocinar: 'Quiero una planta para cocinar o hacer té.'
};

function isAnswered(question: BriefQuestion, brief: Brief): boolean {
  if (question.target === 'symptom') return false;
  return !!brief[question.target];
}

/**
 * Preguntas que de verdad cambian la respuesta, en orden de impacto.
 * Solo devuelve las que el mensaje no responde ya.
 */
export function questionsFor(input: string, brief: Brief = {}): BriefQuestion[] {
  // Al entrar por una de las tres tareas, la IA pregunta aunque la caja esté vacía.
  if (input.trim().length < 4 && brief.goal !== 'elegir' && brief.goal !== 'identificar' && brief.goal !== 'cuidar') return [];

  const detected = detectBrief(input);
  const answered: Brief = { ...detected, ...brief };
  const goal = (brief.goal || inferGoal(input)) as BriefGoal | '';
  const out: BriefQuestion[] = [];

  if (!goal) out.push(GOAL);

  if (goal === 'diagnosticar') {
    if (!hasSymptom(input)) out.push(SYMPTOM);
    out.push(SINCE, DRAINAGE, WATER, RECENT);
  } else if (goal === 'identificar') {
    // Plan 3: primero la etiqueta. Si dice el nombre, no hace falta preguntar más.
    out.push(LABEL_Q);
    if (answered.label !== 'si') out.push(LEAF_Q, GROWTH_Q, BLOOM_Q);
  } else if (goal === 'cuidar') {
    // Plan 4: qué planta es; si ya la cuida, cada cuánto la riega, para comparar (4.5).
    out.push(PLANT_Q, CARING_Q);
    if (answered.caring === 'si') out.push(WATER_NOW);
  } else if (goal === 'elegir') {
    // Plan 1: primero el propósito. Si es para regalar, la casa es de otra persona
    // y no se pregunta por el espacio; solo si debe tener flores.
    const purpose = answered.purpose || (/regal/i.test(input) ? 'regalar' : '');
    out.push(PURPOSE);
    if (purpose === 'regalar') out.push(FLOWERS_Q);
    else out.push(SUN, PETS, SPACE_Q);
  }

  return out.filter((q) => !isAnswered(q, answered));
}

const SYMPTOM_TEXT: Record<string, string> = {
  amarillas: 'Tiene hojas amarillas.',
  manchas: 'Tiene manchas y los bordes secos.',
  enrolladas: 'Tiene las hojas enrolladas o caídas.',
  bichos: 'Veo bichos o telarañas en las hojas.',
  nada: 'No veo nada raro, pero no crece como esperaba.',
  hoja_ancha: 'Sus hojas son grandes y anchas.',
  hoja_carnosa: 'Sus hojas son carnosas y gruesas.',
  hoja_espada: 'Sus hojas son alargadas en forma de espada.',
  hoja_fina: 'Tiene hojas pequeñas o finas.',
  porte_erguido: 'Crece erguida desde la base.',
  porte_colgante: 'Tiene porte colgante o trepador.',
  porte_roseta: 'Crece en roseta compacta.',
  porte_lenoso: 'Tiene tallo o tronco leñoso.'
};

/** Añade el síntoma al mensaje sin convertirlo en un formulario. */
export function applySymptom(input: string, value: string): string {
  const add = SYMPTOM_TEXT[value];
  if (!add) return input;
  const base = input.trim().replace(/[.!?]+$/, '');
  return base ? `${base}. ${add}` : add;
}
