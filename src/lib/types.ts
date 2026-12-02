export type Scope = 'hilo' | 'especie' | 'global';
export type CardType = 'hecho' | 'supuesto' | 'preferencia' | 'artefacto';
export type CardState = 'activo' | 'sin_confirmar' | 'confirmado' | 'corregido' | 'ignorado';
export type Confidence = 'alta' | 'media' | 'baja';
/** Quién sostiene la carta: el usuario o la IA. El tipo nunca sustituye a la voz. */
export type CardSource = 'usuario' | 'ia';
export type NodeStatus = 'lista' | 'borrador' | 'generando' | 'desactualizada';

export interface Term {
  word: string;
  plain: string;
  def: string;
}

export interface Brief {
  goal?: 'elegir' | 'identificar' | 'diagnosticar' | 'cuidar' | '';
  /** Para qué quiere la planta (subtarea 1.1.1 del análisis de tareas). */
  purpose?: 'decorar' | 'regalar' | 'cocinar' | '';
  /** Si la planta para regalar debe tener flores (subtarea 1.1.2.2). */
  flowers?: 'si' | 'no' | '';
  /** Cuidados: qué planta es (nombre científico). */
  plant?: string;
  /** Cuidados: si ya la está cuidando (decide si se hace la subtarea 4.5). */
  caring?: 'si' | 'no' | '';
  /** Identificar: si tiene etiqueta con su nombre (subtarea 3.2.1). */
  label?: 'si' | 'no' | '';
  /** Identificar: cómo son sus hojas (3.1.1). */
  leaf?: 'agujeros' | 'gruesas' | 'largas' | 'corazon' | '';
  /** Identificar: cómo crece (3.1.5). */
  growth?: 'cuelga' | 'derecha' | 'roseta' | '';
  /** Identificar: respuestas a «Afinar con otra pregunta» (manchas, borde, tronco…). */
  pistas?: Record<string, 'si' | 'no'>;
  /** Identificar: plantas que el usuario ya vio y no eran la suya («Ver otras posibles»). */
  excluir?: string[];
  /** Identificar: si tiene flores ahora (3.1.3). */
  bloom?: 'si' | 'no' | '';
  light?: 'poca' | 'indirecta' | 'sol' | '';
  water?: 'bajo' | 'medio' | 'alto' | '';
  drainage?: 'si' | 'no' | 'no_se' | '';
  pets?: 'mascotas' | 'sin_mascotas' | '';
  space?: 'pequeno' | 'mediano' | 'amplio' | '';
  since?: 'menos_semana' | 'semanas' | 'meses' | '';
  recent?: 'abono' | 'trasplante' | 'nada' | '';
}

export interface Card {
  id: string;
  type: CardType;
  text: string;
  state: CardState;
  confidence?: Confidence;
  scope: Scope;
  detail?: string;
  /** 'entrada' = supuesto leído antes de generar; 'generacion' = nació con la lámina. */
  phase?: 'entrada' | 'generacion';
  /** Voz de la carta. Un hecho siempre es del usuario; la IA solo propone o supone. */
  source?: CardSource;
  /** Cita textual del mensaje del usuario, cuando exista. */
  sourceText?: string;
}

export interface Section {
  title: string;
  body: string;
}

export interface Param {
  label: string;
  value: string;
  /** Explicación que el usuario pidió sobre este dato. */
  note?: string;
}

export type PlantArt = 'upright' | 'stems' | 'rosette' | 'trailing' | 'cactus' | 'fern' | 'orchid' | 'palm';
export type PetSafety = 'segura' | 'precaucion' | 'toxica';

export interface Candidate {
  id: string;
  name: string;
  scientific: string;
  art: PlantArt;
  color: string;
  fit: string;
  needs: string;
  light: string;
  water: string;
  size: string;
  difficulty: 1 | 2 | 3;
  pets: PetSafety;
  /** Por qué encaja o no con lo que contó el usuario. ok = encaja; si no, es un aviso. */
  reasons?: { ok: boolean; text: string }[];
  /** Dato que rompe una suposición común («Quizá no lo sabías»). */
  surprise?: string;
  /** Identificar: rasgos para comparar con la planta real, fila por fila. */
  rasgos?: { hojas: string; borde: string; tallo: string; forma: string };
  /** Identificar: la que más coincide con lo que contó el usuario. */
  probable?: boolean;
}

/** Un cuidado que el usuario ya hace, comparado con lo que necesita la planta. */
export interface Rutina {
  dato: string;
  haces: string;
  necesita: string;
  ok: boolean;
  cambio: string;
}

/** Un dato que dio el usuario y por qué importa al escoger una planta. */
export interface Criterio {
  dato: string;
  porque: string;
}

/** Planta que la IA descartó al escoger, con su motivo. */
export interface Descarte {
  name: string;
  why: string;
}

export interface KnowledgeNode {
  id: string;
  branchId: string;
  /** Respuesta de la que nace esta consulta. Sin padre = raíz de una línea. */
  parentId?: string;
  title: string;
  species: string;
  date: string;
  prompt: string;
  esencia: string;
  terms: Term[];
  replaced: Record<string, string>;
  actions: string[];
  params: Param[];
  sections: Section[];
  cards: Card[];
  candidates?: Candidate[];
  /** Plantas que la IA descartó al escoger, con su motivo. */
  descartes?: Descarte[];
  /** Cuidados: lo que hace el usuario comparado con lo que necesita la planta (subtarea 4.5). */
  rutina?: Rutina[];
  /** «Tu lista corta»: plantas que el usuario marcó con «Me interesa». */
  shortlist?: Candidate[];
  /** «Lo que tuve en cuenta»: cada dato del usuario y por qué importa al escoger. */
  criterios?: Criterio[];
  /** Respuesta de «Escoger esta»: cómo reconocer la planta escogida (subtarea 1.5). */
  reconocer?: { name: string; scientific: string };
  brief?: Brief;
  model: string;
  version: number;
  generatedAt: string;
  pinned: boolean;
  status: NodeStatus;
  staleReason?: string;
  milestones: string[];
  done: number;
  /** Pasos de «Qué hacer» que el usuario marcó como hechos (por posición). */
  stepsDone?: number[];
  /** Plantas candidatas que el usuario cambió por otra, para no volver a mostrarlas. */
  discarded?: string[];
}

export interface Branch {
  id: string;
  name: string;
  species: string;
  closed: boolean;
  nodes: KnowledgeNode[];
}

export interface Session {
  id: string;
  title: string;
  branches: Branch[];
}
