<script lang="ts">
  import { onMount } from 'svelte';
  import { ChevronRight, GitBranch, Leaf, MessagesSquare, Plus, ScrollText, Search } from '@lucide/svelte';
  import Buscador from '#lib/components/Buscador.svelte';
  import Herbario from '#lib/components/Herbario.svelte';
  import Invernadero from '#lib/components/Invernadero.svelte';
  import Libro from '#lib/components/Libro.svelte';
  import Mapa from '#lib/components/Mapa.svelte';
  import Opciones from '#lib/components/Opciones.svelte';
  import Estudio from '#lib/components/Estudio.svelte';
  import { hydrateAppState, saveAppState, serializeAppState } from '#lib/persistence';
  import {
    activeBranch,
    activeNode,
    allNodes,
    app,
    loadStressCase,
    newConsultation,
    openLedger,
    openMap,
    openNode,
    openSearch,
    stopGeneration,
    toast
  } from '#lib/store.svelte';

  const branch = $derived(activeBranch());
  const node = $derived(activeNode());
  /** Camino desde la primera respuesta hasta la indicada, para las migas de pan. */
  function caminoHasta(id: string) {
    const out = [];
    let n = allNodes().find((x) => x.id === id);
    while (n) {
      out.unshift(n);
      n = allNodes().find((x) => x.id === n?.parentId);
    }
    return out;
  }

  // Regla 7.8: al volver a una respuesta anterior con las migas de pan, las que venían después
  // siguen en el camino, para poder regresar con un clic. El camino solo cambia si se abre
  // una respuesta que no está en él.
  let finCamino = $state('');
  $effect(() => {
    const id = node?.id ?? '';
    if (!id) return;
    const enCamino = finCamino && caminoHasta(finCamino).some((n) => n.id === id);
    if (!enCamino) finCamino = id;
  });
  const camino = $derived(finCamino ? caminoHasta(finCamino) : node ? caminoHasta(node.id) : []);
  // La conversación donde empezó el camino, para que el primer nombre no cambie al moverse por él.
  const inicio = $derived(app.session.branches.find((b) => b.id === camino[0]?.branchId) ?? branch);

  let hydrated = $state(false);
  // Modo estudio (seguimiento de la mirada): solo con «?estudio=1» en la dirección.
  let estudio = $state(false);
  let quotaWarned = false;

  onMount(() => {
    const params = new URLSearchParams(location.search);
    estudio = params.get('estudio') === '1';
    if (params.get('estres') === '1') {
      loadStressCase();
      hydrated = true;
      return;
    }
    hydrateAppState();
    // En el modo estudio, el participante empieza en la pantalla principal, sin una conversación abierta.
    if (estudio) newConsultation();
    hydrated = true;
  });

  $effect(() => {
    if (!hydrated || app.stress || typeof localStorage === 'undefined') return;
    const serialized = serializeAppState();
    const timer = setTimeout(() => {
      if (!saveAppState(serialized) && !quotaWarned) {
        quotaWarned = true;
        toast('Almacenamiento lleno: exporta o limpia jardines antiguos');
      }
    }, 250);
    return () => clearTimeout(timer);
  });

  function typing(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false;
    return (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable
    );
  }

  function move(dir: -1 | 1) {
    if (!branch || !node) return;
    const list = branch.nodes;
    const index = list.findIndex((n) => n.id === node.id);
    const next = list[index + dir];
    if (next) openNode(next.id);
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      if (app.mapOpen) app.mapOpen = false;
      else if (app.ledgerOpen) app.ledgerOpen = false;
      else if (app.searchOpen) app.searchOpen = false;
      else if (app.leftOpen) app.leftOpen = false;
      else if (app.rightOpen) app.rightOpen = false;
      return;
    }
    if (typing(event.target)) return;
    if (event.key === '/') {
      event.preventDefault();
      openSearch();
    } else if (event.key.toLowerCase() === 'm') {
      openMap();
    } else if (event.key.toLowerCase() === 'l') {
      openLedger('lamina');
    } else if (event.key.toLowerCase() === 'n') {
      newConsultation();
    } else if (event.key === '[') {
      move(-1);
    } else if (event.key === ']') {
      move(1);
    } else if (event.ctrlKey && event.key === '.') {
      stopGeneration();
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="app-shell">
  <header class="topbar">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true"><Leaf size={19} /></span>
      <span>
        <strong>Herbario</strong>
        <small>{app.stress ? 'estrés · 200 respuestas' : 'asistente botánico'}</small>
      </span>
    </div>
    <div class="conv-actions">
      <button class="btn ghost" class:on={app.leftOpen} aria-expanded={app.leftOpen} onclick={() => (app.leftOpen = !app.leftOpen)}>
        <MessagesSquare size={15} /><span class="btn-label">Conversaciones</span>
      </button>
      <button class="btn ghost" onclick={newConsultation} title="Conversación nueva (tecla N)">
        <Plus size={15} /><span class="btn-label">Nueva</span>
      </button>
    </div>
    <nav class="crumbs" aria-label="Dónde estás">
      {#if inicio}<span>{inicio.name}</span>{/if}
      {#each camino as a (a.id)}
        <span class="sep"><ChevronRight size={13} /></span>
        {#if a.id === node?.id}
          <strong aria-current="page">{a.title}</strong>
        {:else}
          <button class="crumb-link" title={a.title} onclick={() => openNode(a.id)}>{a.title}</button>
        {/if}
      {/each}
    </nav>
    <div class="top-actions">
      <button class="btn ghost" onclick={openSearch} aria-label="Buscar (tecla /)">
        <Search size={15} /><span class="btn-label">Buscar</span><kbd>/</kbd>
      </button>
      <button class="btn ghost desktop-only" onclick={() => openLedger('lamina')}>
        <ScrollText size={15} /><span class="btn-label">Historial</span><kbd>L</kbd>
      </button>
      <button class="btn ghost desktop-only" onclick={openMap}>
        <GitBranch size={15} /><span class="btn-label">Árbol</span><kbd>M</kbd>
      </button>
    </div>
  </header>

  {#if app.leftOpen}
    <button class="drawer-scrim" aria-label="Cerrar conversaciones" onclick={() => (app.leftOpen = false)}></button>
  {/if}

  <main class="layout">
    <Herbario />
    <section class="center">
      <Invernadero />
    </section>
    <Opciones />
  </main>
</div>

{#if estudio}<Estudio />{/if}

<Buscador />
<Mapa />
<Libro />

{#if app.toast}
  <div class="toast" role="status"><Leaf size={15} /><span>{app.toast}</span></div>
{/if}
