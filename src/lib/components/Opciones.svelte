<script lang="ts">
  // Panel derecho: el centro de la pantalla construye el conocimiento, y aquí van
  // los pasos de la tarea (sacados del análisis de tareas) y las opciones del paso actual.
  import {
    ArrowRight,
    Check,
    ChevronDown,
    CircleCheck,
    CircleExclamationPoint,
    Droplets,
    Copy,
    Flower2,
    Lightbulb,
    Pin,
    ScanLine,
    TriangleExclamationPoint
  } from '@lucide/svelte';
  import type { Candidate, KnowledgeNode } from '#lib/types';
  import { tick } from 'svelte';
  import { activeNode, allNodes, app, chooseCandidate, toast, togglePin } from '#lib/store.svelte';
  import { applyCandOption, CAND_OPTIONS } from '#lib/engine/ajustes';
  import { adjust, canUndo, closeMenu, undoAdjust } from '#lib/deshacer.svelte';
  import PlantArt from './PlantArt.svelte';

  type Tarea = 'elegir' | 'identificar' | 'cuidar';

  const node = $derived(activeNode());
  const parent = $derived(node?.parentId ? allNodes().find((n) => n.id === node.parentId) : undefined);

  /** Tarea en curso: la que eligió el usuario o, si no la dijo, la que se deduce de la respuesta. */
  const tarea = $derived.by((): Tarea | '' => {
    if (!node) return app.brief.goal === 'elegir' || app.brief.goal === 'identificar' || app.brief.goal === 'cuidar' ? app.brief.goal : '';
    const goal = node.brief?.goal;
    if (goal === 'elegir' || goal === 'identificar' || goal === 'cuidar') return goal;
    if (node.candidates?.length) return node.species === 'Especie por identificar' ? 'identificar' : 'elegir';
    if (parent?.candidates?.length) return parent.species === 'Especie por identificar' ? 'identificar' : 'elegir';
    return '';
  });

  const nombres: Record<Tarea, string> = {
    elegir: 'Escoger una planta',
    identificar: 'Identificar una planta',
    cuidar: 'Conocer sus cuidados'
  };
  const iconos = { elegir: Flower2, identificar: ScanLine, cuidar: Droplets };

  /** Viene de escoger una de las candidatas de la respuesta anterior. */
  const escogida = $derived(!!node && !node.candidates?.length && !!parent?.candidates?.length);

  /** Pasos de cada tarea, con el número de la subtarea del análisis de tareas que apoyan. */
  const pasos = $derived.by(() => {
    const b = node?.brief ?? app.brief;
    if (tarea === 'elegir')
      return [
        { texto: 'Contar cómo es tu espacio', hta: '1.2', hecho: !!node || !!b.light || !!b.pets },
        { texto: 'Contar cuánto tiempo le das', hta: '1.3', hecho: !!node || !!b.water },
        { texto: 'Comparar las opciones', hta: '1.4', hecho: escogida },
        { texto: 'Escoger una y reconocerla', hta: '1.5', hecho: escogida && (node?.stepsDone?.length ?? 0) > 0 }
      ];
    if (tarea === 'identificar')
      return [
        { texto: 'Describir sus hojas y su forma', hta: '3.1', hecho: !!node },
        { texto: 'Comparar las plantas posibles', hta: '3.3', hecho: escogida },
        { texto: 'Decidir el nombre', hta: '3.4', hecho: escogida }
      ];
    if (tarea === 'cuidar')
      return [
        { texto: 'Ver qué luz, riego, tierra y maceta necesita', hta: '4.3', hecho: !!node },
        { texto: 'Entender el porqué de cada dato', hta: '4.4', hecho: !!node?.params.some((p) => p.note) },
        { texto: 'Comparar con cómo la cuidas ahora', hta: '4.5', hecho: !!node && allNodes().some((n) => n.parentId === node.id) },
        { texto: 'Guardar los cuidados', hta: '4.6', hecho: !!node?.pinned }
      ];
    return [];
  });
  const actual = $derived(pasos.findIndex((p) => !p.hecho));

  const generating = $derived(node?.status === 'generando');
  const listas = $derived(!!node && (node.done ?? 0) >= 3 && !generating);
  // Cambiar candidatas solo tiene sentido al escoger una planta, no al identificarla.
  const candAdjustable = $derived(node?.species !== 'Especie por identificar');

  /**
   * Lo que sigue: como el análisis de tareas dice qué hace el usuario después de cada paso,
   * el panel se lo propone antes de que lo pida. Escribir sigue siendo del usuario:
   * los botones solo dejan empezada la frase en la caja de escritura.
   */
  async function empezar(texto: string, goal?: 'cuidar') {
    app.composer = texto;
    if (goal) app.brief = { goal };
    await tick();
    const box = document.getElementById('prompt') as HTMLTextAreaElement | null;
    box?.focus();
    box?.setSelectionRange(texto.length, texto.length);
  }

  async function copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      toast('Nombre copiado');
    } catch {
      toast('No se pudo copiar. Anótalo a mano.');
    }
  }

  const sigue = $derived.by(() => {
    if (!node || !listas) return null;
    // Nombre común de la planta escogida, tomado de las opciones de la respuesta anterior.
    const nombre = parent?.candidates?.find((c) => c.scientific === node.species)?.name ?? node.species;
    if (tarea === 'elegir' && node.candidates?.length && node.candidates.length > 1) {
      const [a, b] = node.candidates;
      return {
        texto: 'Si dudas entre dos, pídeme que te diga en qué se diferencian.',
        accion: 'Comparar dos de ellas',
        hacer: () => empezar(`¿En qué se diferencian ${a.name} y ${b.name}?`)
      };
    }
    if (tarea === 'elegir' && escogida)
      return {
        texto: `Antes de ir al vivero, anota el nombre que debe decir la etiqueta: ${node.species}.`,
        accion: 'Copiar el nombre',
        icono: Copy,
        hacer: () => copiar(node.species)
      };
    if (tarea === 'identificar' && node.candidates?.length)
      return {
        texto: 'Si ninguna se parece, cuéntame otra parte de la planta, como el tallo o las flores.',
        accion: 'Describir otra parte',
        hacer: () => empezar('Además, el tallo de mi planta es ')
      };
    if (tarea === 'identificar' && escogida)
      return {
        texto: 'Ahora que sabes cuál es, puedes conocer sus cuidados.',
        accion: 'Conocer sus cuidados',
        hacer: () => empezar(`¿Qué cuidados necesita ${nombre}?`, 'cuidar')
      };
    if (tarea === 'cuidar' && actual === 1)
      return {
        texto: 'Si no entiendes por qué un dato es así, toca «Preguntar» en ese dato y elige «¿Por qué?».',
        accion: 'Ir a los datos de cuidado',
        hacer: () => document.getElementById('params-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      };
    if (tarea === 'cuidar' && actual === 2)
      return {
        texto: '¿Ya la venías cuidando? Cuéntame cómo, y lo comparo con estos cuidados.',
        accion: 'Contar cómo la cuido',
        hacer: () => empezar('Hasta ahora la riego cada ')
      };
    if (tarea === 'cuidar' && !node.pinned)
      return {
        texto: 'Fija esta respuesta para volver a ella cuando tengas una duda.',
        accion: 'Fijar esta respuesta',
        icono: Pin,
        hacer: () => togglePin(node)
      };
    return null;
  });

  const petLabel: Record<Candidate['pets'], string> = {
    segura: 'Segura',
    precaucion: 'Con precaución',
    toxica: 'Tóxica'
  };
</script>

{#if tarea}
  {@const Icono = iconos[tarea]}
  <aside class="panel-right" aria-label="Tu tarea y sus opciones">
    <section class="task-steps" aria-labelledby="task-title">
      <p class="eyebrow">Tu tarea</p>
      <h2 id="task-title"><Icono size={17} /> {nombres[tarea]}</h2>
      <ol>
        {#each pasos as p, i (p.texto)}
          <li class:hecho={p.hecho} class:ahora={i === actual}>
            <span class="dot" aria-hidden="true">{#if p.hecho}<Check size={11} />{:else}{i + 1}{/if}</span>
            <span>{p.texto}</span>
            {#if i === actual}<span class="sr-only">(paso actual)</span>{/if}
          </li>
        {/each}
      </ol>
    </section>

    {#if sigue}
      {@const IconoSigue = sigue.icono}
      <section class="next-step" aria-labelledby="next-title">
        <p class="eyebrow" id="next-title"><Lightbulb size={12} /> Lo que sigue</p>
        <p>{sigue.texto}</p>
        <button class="btn tiny" onclick={sigue.hacer}>{#if IconoSigue}<IconoSigue size={13} />{/if} {sigue.accion}</button>
      </section>
    {/if}

    {#if node && node.candidates?.length}
      <section class="options" aria-labelledby="options-title">
        <h2 id="options-title">{tarea === 'identificar' ? 'Plantas posibles' : 'Opciones para comparar'}</h2>
        {#if !listas}
          <p class="options-wait">Las opciones aparecen cuando termine la respuesta.</p>
        {:else}
          <div class="cand-list">
            {#each node.candidates as c, i (c.id)}
              <article class="cand side" class:changed={canUndo(node, 'plantas')}>
                <div class="cand-top">
                  <div class="cand-art"><PlantArt art={c.art} color={c.color} /></div>
                  <div>
                    <h3>{c.name}</h3>
                    <p class="scientific">{c.scientific}</p>
                  </div>
                </div>
                <p class="fit">{c.fit}</p>
                <dl class="cand-table">
                  <div><dt>Luz</dt><dd>{c.light}</dd></div>
                  <div><dt>Riego</dt><dd>{c.water}</dd></div>
                  <div><dt>Tamaño</dt><dd>{c.size}</dd></div>
                  <div><dt>Mascotas</dt><dd class="pet {c.pets}">{#if c.pets === 'segura'}<Check size={13} />{:else if c.pets === 'precaucion'}<CircleExclamationPoint size={13} />{:else}<TriangleExclamationPoint size={13} />{/if} {petLabel[c.pets]}</dd></div>
                </dl>
                <div class="cand-actions">
                  <button class="btn tiny" onclick={() => chooseCandidate(c)}>{tarea === 'identificar' ? 'Es esta' : 'Elegir esta'} <ArrowRight size={13} /></button>
                  {#if candAdjustable}
                    <details class="more">
                      <summary class="btn tiny ghost more-toggle">Cambiar <ChevronDown class="chevron" size={12} /></summary>
                      <div class="more-menu">
                        {#each CAND_OPTIONS as o (o.id)}
                          <button class="btn tiny ghost" onclick={(e) => { closeMenu(e); adjust(node, 'plantas', () => applyCandOption(node, i, o.id), 'No encontré otra planta que cumpla eso.'); }}>{o.label}</button>
                        {/each}
                      </div>
                    </details>
                  {/if}
                </div>
              </article>
            {/each}
          </div>
          {#if canUndo(node, 'plantas')}
            <p class="adjust-done"><CircleCheck size={14} /> Cambiaste las opciones. <button class="link" onclick={() => undoAdjust(node)}>Deshacer</button></p>
          {/if}
          {#if node.brief?.pets === 'mascotas' || node.candidates.some((c) => c.pets !== 'segura')}
            <p class="safety-note" role="note">
              <TriangleExclamationPoint size={15} />
              Si convives con mascotas que muerden hojas, confirma con un veterinario si la planta es tóxica.
            </p>
          {/if}
        {/if}
      </section>
    {/if}
  </aside>
{/if}
