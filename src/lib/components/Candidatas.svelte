<script lang="ts">
  // Opciones de plantas en el centro: lado a lado, con las mismas filas a la misma altura,
  // para comparar un dato de un vistazo (regla 2.5). Comparar es parte de construir el conocimiento.
  import {
    ArrowRight,
    Check,
    ChevronDown,
    CircleCheck,
    CircleExclamationPoint,
    Heart,
    Lightbulb,
    TriangleExclamationPoint
  } from '@lucide/svelte';
  import type { Candidate, KnowledgeNode } from '#lib/types';
  import { chooseCandidate } from '#lib/store.svelte';
  import { applyCandOption, CAND_OPTIONS } from '#lib/engine/ajustes';
  import { adjust, canUndo, closeMenu, undoAdjust } from '#lib/deshacer.svelte';
  import { enLista, toggleLista } from '#lib/listaCorta';
  import PlantArt from './PlantArt.svelte';

  let { node }: { node: KnowledgeNode } = $props();

  const identificar = $derived(node.species === 'Especie por identificar');

  const petLabel: Record<Candidate['pets'], string> = {
    segura: 'Segura',
    precaucion: 'Con precaución',
    toxica: 'Tóxica'
  };
</script>

<section class="candidates" aria-label={identificar ? 'Plantas posibles' : 'Opciones para escoger'}>
  {#each node.candidates ?? [] as c, i (c.id)}
    <article class="cand" class:changed={canUndo(node, 'plantas')}>
      <div class="cand-art"><PlantArt art={c.art} color={c.color} /></div>
      <div class="cand-body">
        {#if c.probable}<span class="probable"><Check size={12} /> La más probable</span>{/if}
        <h3>{c.name}</h3>
        <p class="scientific">{c.scientific}</p>
        {#if c.reasons?.length}
          <ul class="reasons">
            {#each c.reasons as r (r.text)}
              <li class:warn={!r.ok}>{#if r.ok}<Check size={14} />{:else}<CircleExclamationPoint size={14} />{/if} {r.text}</li>
            {/each}
          </ul>
          {#if !c.rasgos}<p class="needs">{c.needs}</p>{/if}
        {:else}
          <p class="fit">{c.fit}</p>
        {/if}
        {#if c.surprise}
          <p class="surprise"><Lightbulb size={14} /> <span><strong>Quizá no lo sabías.</strong> {c.surprise}</span></p>
        {/if}
        {#if c.rasgos}
          <!-- Al identificar se compara con la planta real: hojas, borde, tallo y forma (subtarea 3.3.9). -->
          <dl class="cand-table">
            <div><dt>Hojas</dt><dd>{c.rasgos.hojas}</dd></div>
            <div><dt>Borde</dt><dd>{c.rasgos.borde}</dd></div>
            <div><dt>Tallo</dt><dd>{c.rasgos.tallo}</dd></div>
            <div><dt>Forma</dt><dd>{c.rasgos.forma}</dd></div>
          </dl>
        {:else}
        <dl class="cand-table">
          <div><dt>Luz</dt><dd>{c.light}</dd></div>
          <div><dt>Riego</dt><dd>{c.water}</dd></div>
          <div><dt>Tamaño</dt><dd>{c.size}</dd></div>
          <div><dt>Mascotas</dt><dd class="pet {c.pets}">{#if c.pets === 'segura'}<Check size={13} />{:else if c.pets === 'precaucion'}<CircleExclamationPoint size={13} />{:else}<TriangleExclamationPoint size={13} />{/if} {petLabel[c.pets]}</dd></div>
        </dl>
        {/if}
        <div class="cand-actions">
          <button class="btn tiny" onclick={() => chooseCandidate(c)}>{identificar ? 'Es esta' : 'Escoger esta'} <ArrowRight size={13} /></button>
          {#if !identificar}
            <details class="more">
              <summary class="btn tiny ghost more-toggle">Cambiar <ChevronDown class="chevron" size={12} /></summary>
              <div class="more-menu">
                {#each CAND_OPTIONS as o (o.id)}
                  <button class="btn tiny ghost" onclick={(e) => { closeMenu(e); adjust(node, 'plantas', () => applyCandOption(node, i, o.id), 'No encontré otra planta que cumpla eso.'); }}>{o.label}</button>
                {/each}
              </div>
            </details>
            <!-- Subtarea 1.4.4: quedarse con 2 o 3 opciones finales. -->
            <button class="btn tiny ghost interest" class:on={enLista(node, c)} aria-pressed={enLista(node, c)} onclick={() => toggleLista(node, c)}>
              <Heart size={13} fill={enLista(node, c) ? 'currentColor' : 'none'} />
              {enLista(node, c) ? 'En tu lista corta' : 'Me interesa'}
            </button>
          {/if}
        </div>
      </div>
    </article>
  {/each}
</section>

{#if canUndo(node, 'plantas')}
  <p class="adjust-done"><CircleCheck size={14} /> Cambiaste las opciones. <button class="link" onclick={() => undoAdjust(node)}>Deshacer</button></p>
{/if}

<!-- Las descartadas se nombran en «Lo que tuve en cuenta», dentro del criterio que las descartó. -->

{#if node.brief?.pets === 'mascotas' || (node.candidates ?? []).some((c) => c.pets !== 'segura')}
  <p class="safety-note" role="note">
    <TriangleExclamationPoint size={15} />
    Si convives con mascotas que muerden hojas, confirma con un veterinario si la planta es tóxica.
  </p>
{/if}
