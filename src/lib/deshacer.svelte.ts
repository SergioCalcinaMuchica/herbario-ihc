// Ajustes directos sobre la respuesta: cada cambio se puede deshacer, y el «Deshacer»
// aparece junto a la parte que cambió (`changed` dice cuál). Se comparte entre el centro
// de la pantalla y el panel de opciones.
import type { KnowledgeNode } from './types';
import { toast } from './store.svelte';

export const ajuste = $state<{ nodeId: string; before: string; changed: string }>({
  nodeId: '',
  before: '',
  changed: ''
});

function snapshot(n: KnowledgeNode) {
  const { esencia, params, actions, candidates, replaced, stepsDone, discarded } = n;
  return JSON.stringify({ esencia, params, actions, candidates, replaced, stepsDone, discarded });
}

/** Aplica un ajuste guardando cómo estaba antes. Si el ajuste no pudo hacerse, avisa y no cambia nada. */
export function adjust(n: KnowledgeNode, key: string, fn: () => boolean | void, failMessage = '') {
  const before = snapshot(n);
  if (fn() === false) {
    if (failMessage) toast(failMessage);
    return;
  }
  ajuste.nodeId = n.id;
  ajuste.before = before;
  ajuste.changed = key;
}

export function undoAdjust(n: KnowledgeNode) {
  if (ajuste.nodeId !== n.id || !ajuste.before) return;
  const prev = JSON.parse(ajuste.before);
  n.esencia = prev.esencia;
  n.params = prev.params;
  n.actions = prev.actions;
  n.candidates = prev.candidates;
  n.replaced = prev.replaced;
  n.stepsDone = prev.stepsDone ?? [];
  n.discarded = prev.discarded ?? [];
  ajuste.nodeId = '';
  ajuste.before = '';
  ajuste.changed = '';
}

export const canUndo = (n: KnowledgeNode | undefined, key: string) =>
  !!n && ajuste.nodeId === n.id && ajuste.changed === key;

/** Cierra el menú desplegable desde el que se eligió una opción. */
export function closeMenu(e: Event) {
  (e.currentTarget as HTMLElement).closest('details')?.removeAttribute('open');
}
