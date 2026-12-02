<script lang="ts">
  import Candidatas from './Candidatas.svelte';
  import NingunaEsTuPlanta from './NingunaEsTuPlanta.svelte';
  import {
    ArrowDownToLine,
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    Check,
    ChevronDown,
    CircleCheck,
    CircleQuestionMark,
    CircleExclamationPoint,
    CirclePause,
    Download,
    Droplets,
    FlaskConical,
    Flower2,
    Gauge,
    Info,
    Layers,
    Leaf,
    LoaderCircle,
    MessagesSquare,
    PawPrint,
    Pencil,
    Pin,
    RefreshCw,
    Ruler,
    ScanLine,
    Sparkles,
    Sprout,
    Square,
    Sun,
    Thermometer,
    TriangleExclamationPoint,
    Undo2,
    UserRound,
    Wind,
    X
  } from '@lucide/svelte';
  import type { KnowledgeNode, Term } from '#lib/types';
  import {
    activeNode,
    allNodes,
    app,
        discardDraft,
    lineCount,
    openLedger,
    openNode,
    recalc,
    reformulate,
    regenerate,
    replaceTerm,
    restoreTerms,
    resume,
    send,
    stopGeneration,
    togglePin,
    toast
  } from '#lib/store.svelte';
  import { applyAdvice, applyParamOption, makeShorter, makeSimpler, paramOptions } from '#lib/engine/ajustes';
  import { adjust, canUndo as canUndoFor, closeMenu, undoAdjust } from '#lib/deshacer.svelte';

  const node = $derived(activeNode());
  const parentNode = $derived(
    node?.parentId ? allNodes().find((n) => n.id === node.parentId) : undefined
  );
  /**
   * «Lo que ya sabes de esta planta»: lo importante de las respuestas anteriores del camino,
   * para no tener que volver atrás a buscarlo. Cada dato abre la respuesta de donde viene.
   * Es una versión simple, mientras se define la idea de «Guardar planta».
   */
  const sabido = $derived.by(() => {
    const out: { texto: string; desde: string; titulo: string }[] = [];
    if (!node) return out;
    let a = parentNode;
    const vistos = new Set<string>();
    while (a) {
      const add = (texto: string) => {
        if (!vistos.has(texto)) {
          vistos.add(texto);
          out.unshift({ texto, desde: a!.id, titulo: a!.title });
        }
      };
      if (a.reconocer && a.reconocer.scientific === node.species) {
        // Se agregan al revés porque se van poniendo al principio.
        add(`Etiqueta: ${a.reconocer.scientific}`);
        const porque = a.sections.find((s) => s.title === 'Por qué la escogiste')?.body.split(';')[0];
        if (porque) add(`La escogiste porque: ${porque.trim().charAt(0).toLowerCase()}${porque.trim().slice(1)}`);
        else if (a.brief?.goal === 'identificar') add(`La identificaste: ${a.reconocer.name}`);
      }
      if (a.species === node.species && !a.reconocer && a.params.some((p) => p.label === 'Riego')) {
        const riego = a.params.find((p) => p.label === 'Riego')?.value;
        const luz = a.params.find((p) => p.label === 'Luz')?.value;
        if (riego) add(`Riego: ${riego.toLowerCase()}`);
        if (luz) add(`Luz: ${luz.toLowerCase()}`);
      }
      a = allNodes().find((n) => n.id === a?.parentId);
    }
    return out.slice(0, 4);
  });
  const lines = $derived(node ? lineCount(node) : 0);
  const generating = $derived(node?.status === 'generando');
  const done = $derived(node?.done ?? 0);
  const total = $derived(node?.milestones.length || 1);
  const percent = $derived(Math.min(100, Math.round((done / total) * 100)));

  let openTerm = $state<Term | null>(null);
  // «Me dijeron otra cosa»: qué dato tiene abierto el campo y lo que escribió el usuario.
  let consejoIdx = $state(-1);
  let consejo = $state('');
  // Respuesta recién actualizada: el aviso verde se muestra en el lugar del aviso de desactualizada.
  let updatedId = $state('');

  const canUndo = (key: string) => canUndoFor(node, key);

  let lastNodeId = $state('');

  const doors = [
    {
      title: 'Escoger una planta',
      text: 'Te pregunto para qué la quieres y cómo es tu casa.',
      goal: 'elegir' as const,
      // La caja queda vacía: la IA pregunta primero y no escribe por el usuario.
      prompt: ''
    },
    {
      title: 'Identificar una planta',
      text: 'Te pregunto por su etiqueta y cómo son sus hojas.',
      goal: 'identificar' as const,
      prompt: ''
    },
    {
      title: 'Conocer sus cuidados',
      text: 'Te pregunto qué planta es y cómo la cuidas hoy.',
      goal: 'cuidar' as const,
      prompt: ''
    }
  ];

  const doorIcons = [Flower2, ScanLine, Droplets];

  /** Separa un texto con varias ideas (unidas por «;» o por frases) para mostrarlo como lista. */
  function ideas(text: string) {
    return text
      .split(/;\s+|(?<=[^\d]\.)\s+/)
      .map((part) => part.trim().replace(/\.$/, ''))
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1));
  }

  function paramIcon(label: string) {
    const key = label.toLowerCase();
    if (key.startsWith('luz') || key.startsWith('sol')) return Sun;
    if (key.startsWith('agua') || key.startsWith('riego')) return Droplets;
    if (key.startsWith('drenaje')) return ArrowDownToLine;
    if (key.startsWith('mascota')) return PawPrint;
    if (key.startsWith('temperatura')) return Thermometer;
    if (key.startsWith('humedad')) return Wind;
    if (key.startsWith('sustrato')) return Layers;
    if (key.startsWith('época') || key.startsWith('epoca')) return CalendarDays;
    if (key.startsWith('corte')) return ScanLine;
    if (key.startsWith('retiro') || key.startsWith('frecuencia')) return RefreshCw;
    if (key.startsWith('npk') || key.startsWith('abono')) return FlaskConical;
    if (key.startsWith('tamaño') || key.startsWith('tamano') || key.startsWith('espacio') || key.startsWith('porte')) return Ruler;
    if (key.startsWith('dificultad')) return Gauge;
    return Leaf;
  }

  /** Pasa a la tarea «Conocer sus cuidados» de la planta escogida. Lo decide el usuario con el botón. */
  function careFor(n: KnowledgeNode) {
    if (!n.reconocer) return;
    app.composer = `¿Qué cuidados necesita ${n.reconocer.name}?`;
    app.brief = { goal: 'cuidar' };
    app.branchTarget = 'active';
    send([]);
  }

  function startWith(door: (typeof doors)[number]) {
    app.composer = door.prompt;
    app.brief = { goal: door.goal };
    app.activeNodeId = '';
    app.forkFromId = '';
    app.branchTarget = 'new';
    app.newBranchName = '';
    app.leftOpen = false;
    app.rightOpen = false;
  }

  const statusLabels: Record<KnowledgeNode['status'], string> = {
    lista: 'Completa',
    generando: 'Generando',
    borrador: 'Borrador',
    desactualizada: 'Desactualizada'
  };

  /** Marca o desmarca un paso de «Qué hacer» para que el usuario sepa por dónde va. */
  function toggleStep(n: KnowledgeNode, i: number) {
    const marked = n.stepsDone ?? [];
    n.stepsDone = marked.includes(i) ? marked.filter((x) => x !== i) : [...marked, i];
  }

  function segments(n: KnowledgeNode) {
    const terms = [...n.terms].sort((a, b) => b.word.length - a.word.length);
    const out: { text: string; term?: Term }[] = [];
    let rest = n.esencia;
    while (rest) {
      const found = terms.find((t) => rest.toLowerCase().includes(t.word.toLowerCase()));
      if (!found) {
        out.push({ text: rest });
        break;
      }
      const index = rest.toLowerCase().indexOf(found.word.toLowerCase());
      if (index > 0) out.push({ text: rest.slice(0, index) });
      // La marca abarca la palabra entera («tóxicas»), para que el «?» no quede en medio.
      let end = index + found.word.length;
      while (end < rest.length && /\p{L}/u.test(rest[end])) end++;
      out.push({ text: rest.slice(index, end), term: found });
      rest = rest.slice(end);
    }
    return out;
  }

  function apply(term: Term, scope: 'hilo' | 'especie' | 'global') {
    if (!node) return;
    replaceTerm(node, term, scope);
    openTerm = null;
  }

  function download() {
    if (!node) return;
    const context = node.cards
      .map((c) => `- [${c.type}] ${c.text} (${c.source === 'usuario' ? 'tú' : 'IA'})`)
      .join('\n');
    const md = [
      `# ${node.title}`,
      `Especie: ${node.species}`,
      `Fecha: ${node.date}`,
      '',
      '## Lo que pediste',
      node.prompt,
      '',
      '## Respuesta',
      node.esencia,
      '',
      '## Acciones',
      ...node.actions.map((a) => `- ${a}`),
      '',
      '## Parámetros',
      ...node.params.map((p) => `- ${p.label}: ${p.value}`),
      '',
      '## Contexto',
      context,
    ].join('\n');
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `respuesta-${node.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Respuesta exportada');
  }

  $effect(() => {
    const id = node?.id ?? '';
    if (id !== lastNodeId) {
      openTerm = null;
      lastNodeId = id;
    }
  });

  function onWindowClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (!target.closest('.term-wrap')) openTerm = null;
    // Solo un menú abierto a la vez: al tocar fuera de un menú, o al abrir otro, se cierra el anterior.
    document.querySelectorAll('details.more[open]').forEach((d) => {
      if (!d.contains(target)) d.removeAttribute('open');
    });
  }
</script>

<svelte:window onclick={onWindowClick} />

{#if !node}
  <section class="empty">
    <div class="empty-badge" aria-hidden="true"><Sprout size={34} /></div>
    <p class="eyebrow"><Leaf size={12} /> Herbario · asistente botánico</p>
    <h1>¿Qué quieres entender hoy?</h1>
    <p class="empty-lead">
      No necesitas saber de plantas. Cuéntame lo que ves y te pregunto lo que falte.
    </p>
    <div class="doors">
      {#each doors as door, i (door.title)}
        {@const DoorIcon = doorIcons[i]}
        <button class="door" onclick={() => startWith(door)}>
          <span class="door-icon" aria-hidden="true"><DoorIcon size={20} /></span>
          <strong>{door.title}</strong>
          <span>{door.text}</span>
          <span class="door-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
        </button>
      {/each}
    </div>
    <p class="empty-note"><Info size={13} /> Puedes detener la respuesta en cualquier momento: lo que ya salió queda como borrador.</p>
  </section>
{:else}
  <article class="lamina">
    <header class="lamina-head">
      <div class="titles">
        <h1>{node.title}</h1>
        <!-- Una sola línea: la fecha, y el estado solo cuando la respuesta no está completa. -->
        <p class="meta">
          <span>{node.generatedAt}</span>
          {#if node.status !== 'lista'}<span class="status {node.status}">{statusLabels[node.status]}</span>{/if}
        </p>
      </div>
      <div class="head-actions">
        <button class="btn ghost" aria-pressed={node.pinned} onclick={() => togglePin(node)}>
          <Pin size={15} fill={node.pinned ? 'currentColor' : 'none'} /> {node.pinned ? 'Fijado' : 'No fijado'}
        </button>
        <details class="more head-more">
          <summary class="btn ghost more-toggle">Más <ChevronDown class="chevron" size={13} /></summary>
          <div class="more-menu">
            {#if !node.reconocer}
              <button class="btn tiny ghost" onclick={(e) => { closeMenu(e); regenerate(node); }}><RefreshCw size={13} /> Otra versión</button>
            {/if}
            <button class="btn tiny ghost" onclick={(e) => { closeMenu(e); download(); }}><Download size={13} /> Descargar</button>
            <button class="btn tiny ghost" onclick={(e) => { closeMenu(e); reformulate(node); }}><Pencil size={13} /> Editar mi pregunta</button>
            {#if Object.keys(node.replaced).length}
              <button class="btn tiny ghost" onclick={(e) => { closeMenu(e); restoreTerms(node); }}><Undo2 size={13} /> Restaurar palabras difíciles</button>
            {/if}
          </div>
        </details>
      </div>
    </header>

    {#if generating}
      <div class="gen-state" role="status">
        <div>
          <strong><LoaderCircle class="spin" size={16} /> Generando respuesta</strong>
          <span>{done} de {total} · puedes detener y conservar lo parcial</span>
        </div>
        <div class="gen-bar" aria-hidden="true"><span style={`width:${percent}%`}></span></div>
        <button class="btn stop" onclick={stopGeneration}><Square size={12} /> Detener</button>
      </div>
    {:else if node.status === 'borrador'}
      <div class="banner">
        <CirclePause size={17} />
        <div><strong>Detenido.</strong> Lo que ya se generó queda como borrador.</div>
        <div class="banner-actions">
          <button class="btn tiny primary" onclick={() => resume(node)}>Reanudar</button>
          <button class="btn tiny ghost" onclick={() => discardDraft(node)}>Descartar</button>
        </div>
      </div>
    {:else if node.status === 'desactualizada'}
      <div class="banner">
        <CircleExclamationPoint size={17} />
        <div>
          <strong>El contexto cambió:</strong>
          {node.staleReason ?? 'esta respuesta puede estar desactualizada.'}
        </div>
        <button class="btn tiny primary" onclick={() => { recalc(node); updatedId = node.id; }}>Actualizar respuesta</button>
      </div>
    {:else if updatedId === node.id}
      <div class="banner ok" role="status">
        <CircleCheck size={17} />
        <div><strong>La respuesta se actualizó con tus cambios.</strong></div>
        <button class="icon-btn mini" aria-label="Cerrar aviso" onclick={() => (updatedId = '')}><X size={14} /></button>
      </div>
    {/if}

    {#if node.prompt}
      <p class="ask-line" aria-label="Tu mensaje"><span>Preguntaste:</span> {node.prompt}</p>
    {/if}

    {#if sabido.length}
      <div class="sabido" aria-label="Lo que ya sabes de esta planta">
        <span class="sabido-label">Lo que ya sabes de esta planta:</span>
        {#each sabido as d (d.texto)}
          <button class="sabido-item" title="Viene de «{d.titulo}». Toca para abrirla." onclick={() => openNode(d.desde)}>{d.texto}</button>
        {/each}
      </div>
    {/if}

    {#if node.esencia}
      <section class="essence" aria-label="Respuesta">
        <div class="essence-head">
          <p class="eyebrow"><Sparkles size={12} /> Respuesta</p>
          <div class="adjust-bar" role="group" aria-label="Ajustar toda la respuesta">
            <button class="btn tiny ghost" onclick={() => adjust(node, 'todo', () => makeShorter(node), 'La respuesta ya está lo más corta posible.')}>Más corta</button>
            <button class="btn tiny ghost" onclick={() => adjust(node, 'todo', () => makeSimpler(node), 'No hay palabras difíciles en esta respuesta.')}>Más simple</button>
            {#if canUndo('todo')}<button class="btn tiny ghost" onclick={() => undoAdjust(node)}><Undo2 size={12} /> Deshacer</button>{/if}
          </div>
        </div>
        <p class="essence-text">
          {#each segments(node) as part}
            {#if part.term}
              <span class="term-wrap">
                <button class="term" onclick={() => (openTerm = openTerm?.word === part.term?.word ? null : part.term!)}>
                  {node.replaced[part.term.word] ?? part.text}<sup>?</sup>
                </button>
                {#if openTerm?.word === part.term.word}
                  <span class="popover">
                    <button class="icon-btn mini pop-close" aria-label="Cerrar" onclick={() => (openTerm = null)}><X size={12} /></button>
                    <strong>{part.term.word}</strong>
                    <span class="def">{part.term.def}</span>
                    <span class="popover-label">Cambiar por lenguaje llano en:</span>
                    <span class="popover-actions">
                      <button class="btn tiny" onclick={() => apply(part.term!, 'hilo')}>Esta conversación</button>
                      <button class="btn tiny" onclick={() => apply(part.term!, 'especie')}>Esta planta</button>
                      <button class="btn tiny" onclick={() => apply(part.term!, 'global')}>Siempre</button>
                    </span>
                  </span>
                {/if}
              </span>
            {:else}
              {part.text}
            {/if}
          {/each}
        </p>
      </section>
    {/if}


    {#if done >= 1 && node.rutina?.length}
      <!-- Subtarea 4.5: comparar la rutina actual con los cuidados que necesita. -->
      <section class="rutina" aria-labelledby="rutina-title">
        <h2 id="rutina-title">Lo que haces y lo que necesita</h2>
        {#each node.rutina as r (r.dato)}
          <div class="rutina-row" class:warn={!r.ok}>
            <span class="rutina-icon" aria-hidden="true">{#if r.ok}<Check size={15} />{:else}<CircleExclamationPoint size={15} />{/if}</span>
            <div>
              <strong>{r.dato}.</strong> Tú: {r.haces.toLowerCase()}. Necesita: {r.necesita.toLowerCase()}.
              <span class="rutina-cambio">{r.cambio}</span>
            </div>
          </div>
        {/each}
      </section>
    {/if}

    {#if done >= 1 && node.criterios?.length}
      <section class="criterios" aria-labelledby="criterios-title">
        <h2 id="criterios-title">Lo que tuve en cuenta</h2>
        <ul>
          {#each node.criterios as c (c.dato)}
            <li><strong>{c.dato}.</strong> {c.porque}</li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if done >= 3 && node.candidates?.length}
      <Candidatas {node} />
    {/if}

    {#if done >= node.milestones.length && node.species === 'Especie por identificar' && node.brief?.label !== 'si' && (node.candidates?.length || node.brief?.excluir?.length)}
      <NingunaEsTuPlanta {node} />
    {/if}

    {#if done >= 1 && node.actions.length}
      <section class="actions" aria-label="Acciones">
        <h2>Qué hacer <span class="steps-count">{node.stepsDone?.length ?? 0} de {node.actions.length} hechos</span></h2>
        <ol>
          {#each node.actions as action, i (action)}
            <li class:hecho={node.stepsDone?.includes(i)}>
              <label>
                <input type="checkbox" checked={node.stepsDone?.includes(i) ?? false} onchange={() => toggleStep(node, i)} />
                <span class="num">{i + 1}</span>
                <span>{action}</span>
              </label>
            </li>
          {/each}
        </ol>
      </section>
    {/if}

    {#if done >= 2 && node.reconocer}
      <section class="next-task" aria-label="Siguiente tarea">
        <div>
          <strong>{node.brief?.goal === 'identificar' ? 'Ahora que sabes cuál es' : 'Cuando la tengas en casa'}</strong>
          <span>Aprende qué luz, riego y tierra necesita, y por qué.</span>
        </div>
        <button class="btn" onclick={() => careFor(node)}><Droplets size={15} /> Conocer sus cuidados</button>
      </section>
    {/if}

    {#if done >= 2 && node.params.length}
      <section class="params-block" aria-labelledby="params-title">
        <h2 id="params-title">{node.reconocer && node.brief?.goal === 'identificar' ? 'Sus rasgos' : 'Datos de cuidado'}</h2>
        <div class="params">
          {#each node.params as p, i (p.label)}
            {@const ParamIcon = paramIcon(p.label)}
            {@const options = paramOptions(p)}
            <div class="param" class:has-note={p.note} class:changed={canUndo(`dato:${p.label}`)}>
              <span class="k"><ParamIcon size={12} /> {p.label}</span>
              <strong class="v">{p.value}</strong>
              {#if options.length}
                <details class="more param-more">
                  <summary class="btn tiny ghost more-toggle"><CircleQuestionMark size={12} /> Preguntar <ChevronDown class="chevron" size={12} /></summary>
                  <div class="more-menu">
                    {#each options as o (o.id)}
                      <button class="btn tiny ghost" onclick={(e) => { closeMenu(e); if (o.id === 'dijeron') { consejoIdx = i; consejo = ''; } else adjust(node, `dato:${p.label}`, () => applyParamOption(node, i, o.id)); }}>{o.label}</button>
                    {/each}
                  </div>
                </details>
              {/if}
              {#if consejoIdx === i}
                <form class="advice" onsubmit={(e) => { e.preventDefault(); if (!consejo.trim()) return; adjust(node, `dato:${p.label}`, () => applyAdvice(node, i, consejo)); consejoIdx = -1; }}>
                  <label for="advice-{i}">¿Qué te dijeron?</label>
                  <input id="advice-{i}" bind:value={consejo} placeholder="Por ejemplo: riégala todos los días" />
                  <div class="advice-actions">
                    <button class="btn tiny" type="submit">Revisar</button>
                    <button class="btn tiny ghost" type="button" onclick={() => (consejoIdx = -1)}>Cancelar</button>
                  </div>
                </form>
              {/if}
              {#if p.note}
                <p class="param-note">
                  {p.note}
                  {#if canUndo(`dato:${p.label}`)}<button class="link" onclick={() => undoAdjust(node)}>Deshacer</button>{/if}
                </p>
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {/if}

    {#if done >= 3 && node.sections.length}
      <section class="sections">
        {#each node.sections as s, i (s.title + i)}
          <details class="section">
            <summary>
              <span class="section-title">{s.title}</span>
              <span class="section-cue">
                <span class="cue-closed">Ver detalles</span>
                <span class="cue-open">Ocultar</span>
                <ChevronDown class="chevron" size={15} />
              </span>
            </summary>
            {#if ideas(s.body).length > 1}
              <ul class="body">{#each ideas(s.body) as item (item)}<li>{item}</li>{/each}</ul>
            {:else}
              <p class="body">{s.body}</p>
            {/if}
          </details>
        {/each}
      </section>
    {/if}

  </article>
{/if}
