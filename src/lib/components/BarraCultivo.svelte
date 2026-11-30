<script lang="ts">
  import {
    GitFork,
    Leaf,
    PenLine,
    Send,
    Square,
    TriangleExclamationPoint,
    WandSparkles
  } from '@lucide/svelte';
  import {
    activeBranch,
    activeNode,
    app,
    childrenOf,
    forkSource,
    promptSpecies,
    send,
    stopGeneration,
    streamingNode,
    suggestAssumptions
  } from '#lib/store.svelte';
  import { detectBrief, LABEL_TEXT, questionsFor } from '#lib/brief';
  import BriefWizard from './BriefWizard.svelte';

  let briefOpen = $state(false);
  let textarea: HTMLTextAreaElement | undefined = $state();

  const streaming = $derived(streamingNode());
  const branch = $derived(activeBranch());
  const current = $derived(activeNode());
  const children = $derived(childrenOf(current));
  const fork = $derived(forkSource());
  const named = $derived(promptSpecies(app.composer));
  const mismatch = $derived(
    named &&
      branch?.species &&
      branch.species !== 'Selección' &&
      branch.species !== 'Varias especies' &&
      branch.species !== named
      ? named
      : null
  );
  const canSend = $derived(!!app.composer.trim() && !streaming);
  const activeGoal = $derived(app.brief.goal || current?.brief?.goal || '');
  const placeholder = $derived(
    activeGoal === 'elegir' || branch?.species === 'Varias especies'
      ? 'Cuéntame para qué quieres la planta y dónde irá…'
      : activeGoal === 'identificar'
        ? 'Describe hojas, tallo, tamaño o dónde está la planta…'
        : 'Cuéntame qué le pasa a tu planta…'
  );
  const detected = $derived(detectBrief(app.composer));
  const hints = $derived(suggestAssumptions(app.composer, { ...detected, ...app.brief }));
  const visibleHints = $derived(hints.filter((h) => !app.assumptionOff[h.id]));

  function hintValue(id: string, fallback: string) {
    return app.assumptionEdits[id] ?? fallback;
  }

  function editHint(id: string, value: string) {
    app.assumptionEdits[id] = value;
  }

  function removeHint(id: string) {
    app.assumptionOff[id] = true;
  }

  function restoreHints() {
    app.assumptionEdits = {};
    app.assumptionOff = {};
  }

  function assumptions() {
    const fromHints = visibleHints.map((h) => ({ text: hintValue(h.id, h.text) }));
    const fromQuestions = questionsFor(app.composer, app.brief).map((q) => ({
      text: q.assumption,
      detail: `No lo respondiste. ${q.detail}`
    }));

    const seen = new Set<string>();
    return [...fromHints, ...fromQuestions]
      .filter((a) => {
        const key = a.text.trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 3);
  }

  function submit() {
    if (!canSend) return;
    if (mismatch) return;
    // Las preguntas ya se respondieron: se cierran para que la respuesta quede a la vista.
    if (send(assumptions())) briefOpen = false;
  }

  function sendForSpecies() {
    if (!mismatch) return;
    send(assumptions(), { newSpecies: mismatch });
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  $effect(() => {
    if (!app.activeNodeId) textarea?.focus();
  });

  // Al entrar por «Escoger una planta», la IA hace su primera pregunta sin esperar a que escribas.
  let lastGoal = '';
  $effect(() => {
    const goal = app.activeNodeId ? '' : app.brief.goal ?? '';
    const vacia = !app.composer.trim() || app.composer === LABEL_TEXT.no;
    if (goal && goal !== lastGoal && (goal === 'elegir' || goal === 'identificar' || goal === 'cuidar') && vacia) briefOpen = true;
    lastGoal = goal;
  });
</script>

<div class="composer" aria-label="Nueva consulta">
  <div class="composer-box">
    <BriefWizard bind:open={briefOpen} />

    {#if mismatch}
      <div class="species-warning" role="alert">
        <div>
          <strong><TriangleExclamationPoint size={14} /> Estás en {branch?.name} ({branch?.species})</strong>
          <p>
            Tu mensaje habla de {mismatch}. Si genero aquí, mezclo el contexto de dos plantas.
          </p>
        </div>
        <button class="btn primary" onclick={sendForSpecies}>
          Crear conversación de {mismatch.split(' ')[0]}
        </button>
      </div>
    {/if}

    <!-- Regla 5.5: el aviso solo aparece cuando importa, al empezar a escribir, y en una línea discreta. -->
    {#if !mismatch && (fork || (children.length && app.composer.trim()))}
      <p class="fork-note" role="status">
        <GitFork size={13} />
        {#if fork}
          Esto abre una conversación nueva desde «{fork.title}». La respuesta original no cambia.
        {:else}
          Estás en una respuesta anterior: lo que generes abre una conversación nueva.
        {/if}
      </p>
    {/if}

    <label class="composer-label" for="prompt"><PenLine size={13} /> Escribe aquí tu pregunta</label>
    <textarea
      id="prompt"
      bind:this={textarea}
      bind:value={app.composer}
      rows="1"
      {placeholder}
      onkeydown={onKey}
    ></textarea>

    <div class="composer-foot">
      <span class="composer-hint">
        <Leaf size={12} />
        {#if branch}<span>{branch.name} · {branch.species}</span>{:else}Conversación nueva{/if}
        <span class="sep">·</span><kbd>Enter</kbd> para generar
      </span>
      <div class="composer-actions">
        <button
          class="btn ghost"
          onclick={() => (briefOpen = !briefOpen)}
        ><WandSparkles size={15} /> Afina la respuesta</button>
        {#if streaming}
          <button class="btn stop" onclick={stopGeneration}><Square size={12} /> Detener</button>
        {:else}
          <button class="btn primary" disabled={!canSend || !!mismatch} onclick={submit}><Send size={14} /> Generar</button>
        {/if}
      </div>
    </div>
  </div>
</div>
