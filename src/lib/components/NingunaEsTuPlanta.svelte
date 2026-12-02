<script lang="ts">
  // «¿Ninguna es tu planta?»: salidas cuando ninguna de las opciones es la planta del usuario.
  // Sigue el Plan 3 del análisis de tareas: si ningún nombre convence, se observa más (3.1)
  // o se consulta otra fuente (3.3.6).
  import { Copy, ListRestart, MessageCircleQuestionMark, Search } from '@lucide/svelte';
  import type { KnowledgeNode } from '#lib/types';
  import { toast, updateBrief } from '#lib/store.svelte';
  import { ajuste } from '#lib/deshacer.svelte';
  import { descripcionParaAyuda, preguntaParaAfinar } from '#lib/engine/identificar';

  let { node }: { node: KnowledgeNode } = $props();

  let abierto = $state<'' | 'afinar' | 'ayuda'>('');

  const texto = $derived(node.prompt.toLowerCase());
  const pregunta = $derived(preguntaParaAfinar(texto, node.brief ?? {}));
  const ayuda = $derived(descripcionParaAyuda(texto, node.brief ?? {}));
  const hayOpciones = $derived(!!node.candidates?.length);

  function cambiar(change: Parameters<typeof updateBrief>[1]) {
    updateBrief(node, change);
    ajuste.nodeId = '';
  }

  function verOtras() {
    const ids = (node.candidates ?? []).map((c) => c.id);
    cambiar({ excluir: [...(node.brief?.excluir ?? []), ...ids] });
    abierto = '';
  }

  function responder(valor: 'si' | 'no') {
    if (!pregunta) return;
    cambiar({ pistas: { ...(node.brief?.pistas ?? {}), [pregunta.id]: valor } });
    abierto = '';
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(ayuda);
      toast('Descripción copiada');
    } catch {
      toast('No se pudo copiar. Puedes seleccionarla y copiarla a mano.');
    }
  }
</script>

<section class="ninguna" aria-labelledby="ninguna-title">
  <h2 id="ninguna-title">{hayOpciones ? '¿Ninguna es tu planta?' : 'Pide ayuda a alguien'}</h2>
  {#if hayOpciones}
    <div class="ninguna-actions">
      <button class="btn tiny" onclick={verOtras}><ListRestart size={14} /> Ver otras posibles</button>
      {#if pregunta}
        <button class="btn tiny" class:on={abierto === 'afinar'} aria-expanded={abierto === 'afinar'} onclick={() => (abierto = abierto === 'afinar' ? '' : 'afinar')}>
          <Search size={14} /> Afinar con otra pregunta
        </button>
      {/if}
      <button class="btn tiny" class:on={abierto === 'ayuda'} aria-expanded={abierto === 'ayuda'} onclick={() => (abierto = abierto === 'ayuda' ? '' : 'ayuda')}>
        <MessageCircleQuestionMark size={14} /> Pedir ayuda a alguien
      </button>
    </div>
  {/if}

  {#if node.brief?.excluir?.length}
    <button class="link volver" onclick={() => cambiar({ excluir: [] })}>Volver a ver las primeras opciones</button>
  {/if}

  {#if abierto === 'afinar' && pregunta}
    <div class="ninguna-panel">
      <p><strong>{pregunta.texto}</strong></p>
      <div class="ninguna-answers">
        <button class="btn tiny" onclick={() => responder('si')}>Sí</button>
        <button class="btn tiny" onclick={() => responder('no')}>No</button>
        <button class="btn tiny ghost" onclick={() => (abierto = '')}>No sé</button>
      </div>
    </div>
  {/if}

  {#if abierto === 'ayuda' || !hayOpciones}
    <div class="ninguna-panel">
      <p>Puede ser una planta que todavía no conozco. Manda esta descripción con una foto a un vivero, a alguien con experiencia o a un grupo de plantas:</p>
      <blockquote>{ayuda}</blockquote>
      <button class="btn tiny" onclick={copiar}><Copy size={13} /> Copiar la descripción</button>
    </div>
  {/if}
</section>
