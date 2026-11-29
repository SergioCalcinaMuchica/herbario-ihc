// «Tu lista corta»: las plantas que el usuario marcó con «Me interesa»
// (subtarea 1.4.4 del análisis de tareas: quedarse con 2 o 3 opciones finales).
// Se guarda la planta entera, para no perderla si después cambia las opciones.
import type { Candidate, KnowledgeNode } from './types';
import { toast } from './store.svelte';

export const MAX_LISTA = 3;

export function enLista(node: KnowledgeNode, c: Candidate): boolean {
  return (node.shortlist ?? []).some((x) => x.name === c.name);
}

export function toggleLista(node: KnowledgeNode, c: Candidate) {
  const list = node.shortlist ?? [];
  if (enLista(node, c)) {
    node.shortlist = list.filter((x) => x.name !== c.name);
    return;
  }
  if (list.length >= MAX_LISTA) {
    toast(`Tu lista corta ya tiene ${MAX_LISTA} plantas. Quita una para agregar otra.`);
    return;
  }
  node.shortlist = [...list, { ...c }];
}
