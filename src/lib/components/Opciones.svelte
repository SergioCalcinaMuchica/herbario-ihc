<script lang="ts">
  // Panel derecho: el centro construye el conocimiento (la respuesta y las opciones para comparar),
  // y aquí va el proceso del usuario: los pasos de la tarea, lo que dijo, su lista corta y lo que sigue.
  import { Check, Copy, Droplets, Flower2, Heart, Lightbulb, Pin, ScanLine, X } from '@lucide/svelte';
  import { tick } from 'svelte';
  import type { KnowledgeNode } from '#lib/types';
  import { activeNode, allNodes, app, chooseCandidate, toast, togglePin, unconfirmed, updateBrief } from '#lib/store.svelte';
  import { purposeOf } from '#lib/engine/context';
  import { toggleLista } from '#lib/listaCorta';
  import { ajuste } from '#lib/deshacer.svelte';
  import { LABEL_TEXT } from '#lib/brief';
  import PlantArt from './PlantArt.svelte';
  import SupuestosCriticos from './SupuestosCriticos.svelte';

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

  const supuestos = $derived(unconfirmed(node).length > 0);

  const nombres: Record<Tarea, string> = {
    elegir: 'Escoger una planta',
    identificar: 'Identificar una planta',
    cuidar: 'Conocer sus cuidados'
  };
  const iconos = { elegir: Flower2, identificar: ScanLine, cuidar: Droplets };

  /** Viene de escoger una de las candidatas de la respuesta anterior. */
  const escogida = $derived(!!node?.reconocer || (!!node && !node.candidates?.length && !!parent?.candidates?.length));

  /** Pasos de cada tarea, con el número de la subtarea del análisis de tareas que apoyan. */
  const pasos = $derived.by(() => {
    const b = node?.brief ?? app.brief;
    if (tarea === 'elegir')
      return [
        { texto: 'Decir para qué la quieres', hta: '1.1', hecho: !!node || !!b.purpose },
        // Plan 1: si es para regalar, la casa es de otra persona y no se pregunta por el lugar.
        b.purpose === 'regalar'
          ? { texto: 'Decir si debe tener flores', hta: '1.1.2', hecho: !!node || !!b.flowers }
          : { texto: 'Contar cómo es el lugar donde irá', hta: '1.2', hecho: !!node || (!!b.light && !!b.pets) },
        { texto: 'Comparar las opciones', hta: '1.4', hecho: escogida },
        { texto: 'Escoger una y reconocerla', hta: '1.5', hecho: escogida && (node?.stepsDone?.length ?? 0) > 0 }
      ];
    if (tarea === 'identificar')
      return b.label === 'si'
        ? [
            { texto: 'Revisar si tiene etiqueta', hta: '3.2.1', hecho: true },
            { texto: 'Leer el nombre de la etiqueta', hta: '3.2.1', hecho: !!node?.reconocer },
            { texto: 'Decidir el nombre', hta: '3.4', hecho: escogida && (node?.stepsDone?.length ?? 0) > 0 }
          ]
        : [
            { texto: 'Revisar si tiene etiqueta', hta: '3.2.1', hecho: !!node || !!b.label },
            { texto: 'Contar cómo es', hta: '3.1', hecho: !!node || (!!b.leaf && !!b.growth) },
            { texto: 'Comparar con tu planta', hta: '3.3', hecho: escogida },
            { texto: 'Decidir el nombre', hta: '3.4', hecho: escogida && (node?.stepsDone?.length ?? 0) > 0 }
          ];
    if (tarea === 'cuidar') {
      // Plan 4: comparar con la rutina (4.5) solo si ya se venía cuidando la planta.
      const lista = [
        { texto: 'Decir qué planta es', hta: '4.1', hecho: !!node || !!b.plant },
        { texto: 'Ver sus cuidados', hta: '4.3', hecho: !!node },
        { texto: 'Entender el porqué', hta: '4.4', hecho: !!node?.params.some((p) => p.note) }
      ];
      if (b.caring === 'si') lista.push({ texto: 'Comparar con lo que haces', hta: '4.5', hecho: !!node?.rutina?.length });
      lista.push({ texto: 'Guardar el resumen', hta: '4.6', hecho: !!node && (node.pinned || copiados.includes(node.id)) });
      return lista;
    }
    return [];
  });
  const actual = $derived(pasos.findIndex((p) => !p.hecho));

  const generating = $derived(node?.status === 'generando');
  const listas = $derived(!!node && !generating && (node.done ?? 0) >= Math.min(3, node.milestones.length || 1));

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

  // Respuestas cuyo resumen ya se copió (paso «Guardar el resumen», subtarea 4.6).
  let copiados = $state<string[]>([]);

  /** Resumen de cuidados en texto simple: los datos, la estación y los cambios que debe hacer. */
  async function copiarResumen(n: KnowledgeNode) {
    const lineas = [
      n.title,
      ...n.params.map((p) => `${p.label}: ${p.value}`),
      ...n.sections.filter((x) => x.title === 'En invierno y en verano').map((x) => x.body),
      ...(n.rutina ?? []).filter((r) => !r.ok).map((r) => `Cambio: ${r.cambio}`)
    ];
    try {
      await navigator.clipboard.writeText(lineas.join('\n'));
      copiados = [...copiados, n.id];
      toast('Resumen copiado');
    } catch {
      toast('No se pudo copiar. Puedes usar «Más → Descargar».');
    }
  }

  const sigue = $derived.by(() => {
    if (!node || !listas) return null;
    // Al comparar opciones no se sugiere nada: las tarjetas lado a lado ya son la comparación.
    if (tarea === 'identificar' && !node.candidates?.length && !node.reconocer && !node.brief?.excluir?.length)
      return {
        texto: 'Respóndeme cómo son sus hojas y cómo crece, y te muestro las plantas posibles.',
        accion: 'Describir sus hojas',
        hacer: () => {
          // Plan 3: si la etiqueta no sirve, se vuelve a observar la planta (3.1).
          app.activeNodeId = '';
          app.brief = { goal: 'identificar', label: 'no' };
          app.composer = LABEL_TEXT.no;
        }
      };
    if (tarea === 'identificar' && escogida)
      return {
        texto: `Anota su nombre para buscar sus cuidados o pedirla en un vivero: ${node.reconocer?.name ?? ''} (${node.species}).`,
        accion: 'Copiar el nombre',
        icono: Copy,
        hacer: () => copiar(`${node.reconocer?.name ?? ''} (${node.species})`)
      };
    if (tarea === 'elegir' && escogida)
      return {
        texto: `Antes de ir al vivero, anota el nombre que debe decir la etiqueta: ${node.species}.`,
        accion: 'Copiar el nombre',
        icono: Copy,
        hacer: () => copiar(node.species)
      };
    // Al identificar, las salidas para cuando ninguna es la planta están debajo de las opciones.
    if (tarea === 'identificar' && (node.candidates?.length || node.brief?.excluir?.length)) return null;
    if (tarea === 'cuidar' && pasos[actual]?.hta === '4.4')
      return {
        texto: 'Si no entiendes por qué un dato es así, toca «Preguntar» en ese dato y elige «¿Por qué?».',
        accion: 'Ir a los datos de cuidado',
        hacer: () => document.getElementById('params-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        // Si ya dijo si la cuidaba, el resumen se puede copiar sin pasar por este paso.
        extra: node.brief?.caring ? { accion: 'Copiar el resumen', hacer: () => copiarResumen(node) } : undefined
      };
    // Solo se pregunta si ya la cuidaba cuando el usuario no lo dijo; si dijo «recién llega», se pasa al resumen.
    if (tarea === 'cuidar' && !node.brief?.caring && !node.rutina?.length)
      return {
        texto: '¿Ya la venías cuidando? Márcalo en «Lo que sé de ti» y comparo lo que haces con lo que necesita.',
        accion: 'Ir a Lo que sé de ti',
        hacer: () => document.getElementById('data-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      };
    if (tarea === 'cuidar')
      return {
        texto: 'Copia el resumen para tenerlo a mano o mandárselo a quien la riegue cuando no estés.',
        accion: 'Copiar el resumen',
        icono: Copy,
        hacer: () => copiarResumen(node)
      };
    return null;
  });

  type Fila = {
    campo: 'purpose' | 'light' | 'pets' | 'space' | 'flowers' | 'leaf' | 'growth' | 'bloom' | 'caring' | 'water';
    titulo: string;
    actual: string;
    opciones: { valor: string; texto: string }[];
  };

  /** Se pueden cambiar los datos en la respuesta de opciones para escoger. */
  const datosEditables = $derived(
    listas && (((tarea === 'elegir' || tarea === 'identificar') && !!node?.candidates?.length) || (tarea === 'cuidar' && !node?.reconocer))
  );

  const filasDatos = $derived.by(() => {
    if (!node) return [];
    const b = node.brief ?? {};
    if (tarea === 'cuidar') {
      const filas: Fila[] = [
        {
          campo: 'caring',
          titulo: '¿Ya la cuidas?',
          actual: b.caring ?? '',
          opciones: [
            { valor: 'si', texto: 'Sí' },
            { valor: 'no', texto: 'No, recién llega' }
          ]
        }
      ];
      if (b.caring === 'si')
        filas.push({
          campo: 'water',
          titulo: 'La riegas',
          actual: b.water ?? '',
          opciones: [
            { valor: 'alto', texto: 'Cada 3 a 5 días' },
            { valor: 'medio', texto: 'Cada 7 a 10 días' },
            { valor: 'bajo', texto: 'Cada 2 semanas o más' }
          ]
        });
      return filas;
    }
    if (tarea === 'identificar')
      return [
        {
          campo: 'leaf' as const,
          titulo: 'Hojas',
          actual: b.leaf ?? '',
          opciones: [
            { valor: 'agujeros', texto: 'Con agujeros' },
            { valor: 'gruesas', texto: 'Gruesas' },
            { valor: 'largas', texto: 'Largas' },
            { valor: 'corazon', texto: 'De corazón' }
          ]
        },
        {
          campo: 'growth' as const,
          titulo: 'Cómo crece',
          actual: b.growth ?? '',
          opciones: [
            { valor: 'cuelga', texto: 'Cuelga o trepa' },
            { valor: 'derecha', texto: 'Derecha' },
            { valor: 'roseta', texto: 'Rosa baja' }
          ]
        },
        {
          campo: 'bloom' as const,
          titulo: 'Flores ahora',
          actual: b.bloom ?? '',
          opciones: [
            { valor: 'si', texto: 'Sí' },
            { valor: 'no', texto: 'No' }
          ]
        }
      ];
    const purpose = b.purpose || purposeOf(node.prompt.toLowerCase(), b);
    const filas: Fila[] = [
      {
        campo: 'purpose',
        titulo: 'Para qué',
        actual: purpose,
        opciones: [
          { valor: 'decorar', texto: 'Decorar' },
          { valor: 'regalar', texto: 'Regalar' },
          { valor: 'cocinar', texto: 'Cocinar' }
        ]
      }
    ];
    if (purpose === 'regalar')
      filas.push({
        campo: 'flowers',
        titulo: 'Flores',
        actual: b.flowers ?? '',
        opciones: [
          { valor: 'si', texto: 'Con flores' },
          { valor: 'no', texto: 'Solo hojas' }
        ]
      });
    else
      filas.push(
        {
          campo: 'light',
          titulo: 'Sol directo',
          actual: b.light ?? '',
          opciones: [
            { valor: 'sol', texto: 'Varias horas' },
            { valor: 'indirecta', texto: 'Un rato' },
            { valor: 'poca', texto: 'No le llega' }
          ]
        },
        {
          campo: 'pets',
          titulo: 'Gatos o perros',
          actual: b.pets ?? '',
          opciones: [
            { valor: 'mascotas', texto: 'Sí' },
            { valor: 'sin_mascotas', texto: 'No' }
          ]
        },
        {
          campo: 'space',
          titulo: 'Espacio',
          actual: b.space ?? '',
          opciones: [
            { valor: 'pequeno', texto: 'Poco' },
            { valor: 'mediano', texto: 'Mediano' },
            { valor: 'amplio', texto: 'Mucho' }
          ]
        }
      );
    return filas;
  });

  /** La lista corta vive en la respuesta de opciones; desde «Cómo reconocer» se sigue viendo la de su respuesta anterior. */
  const listaNode = $derived(node?.candidates?.length && tarea === 'elegir' ? node : node?.reconocer ? parent : undefined);
  const listaVisible = $derived(tarea === 'elegir' && !!listaNode && listas);
</script>

{#if tarea || supuestos}
  <aside class="panel-right" aria-label="Pasos y opciones">
    {#if tarea}
    {@const Icono = iconos[tarea]}
    <section class="task-steps" aria-labelledby="task-title">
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
    {/if}



    {#if datosEditables && node}
      <!-- «Lo que sé de ti»: los datos quedan a la vista y se cambian con un toque (regla 7.9). -->
      <section class="my-data" aria-labelledby="data-title">
        <h2 id="data-title">Lo que sé de ti</h2>
        <p class="panel-hint">Toca otra respuesta y cambio las opciones.</p>
        {#each filasDatos as fila (fila.campo)}
          <div class="data-row" role="group" aria-label={fila.titulo}>
            <span class="data-label">{fila.titulo}</span>
            <div class="data-options">
              {#each fila.opciones as o (o.valor)}
                <button
                  class="data-option"
                  class:on={fila.actual === o.valor}
                  aria-pressed={fila.actual === o.valor}
                  onclick={() => { if (fila.actual === o.valor) return; updateBrief(node, { [fila.campo]: o.valor }); ajuste.nodeId = ''; }}
                >{o.texto}</button>
              {/each}
            </div>
          </div>
        {/each}
      </section>
    {/if}

    <!-- Lo que la IA supuso: lo decide el usuario, por eso va aquí y no en medio de la respuesta. -->
    <SupuestosCriticos />

    {#if listaVisible && listaNode}
      <!-- «Tu lista corta»: subtarea 1.4.4, quedarse con 2 o 3 opciones finales. -->
      <section class="shortlist" aria-labelledby="short-title">
        <h2 id="short-title"><Heart size={16} /> Tu lista corta</h2>
        {#if !(listaNode.shortlist ?? []).length}
          <p class="panel-hint">Marca «Me interesa» en las plantas que te gusten. Quedan aquí aunque cambies las opciones.</p>
        {:else}
          <ul>
            {#each listaNode.shortlist ?? [] as c (c.name)}
              <li>
                <div class="short-art"><PlantArt art={c.art} color={c.color} /></div>
                <div class="short-text">
                  <strong>{c.name}</strong>
                  <span>Luz {c.light.toLowerCase()} · riego {c.water.toLowerCase()}</span>
                </div>
                {#if node?.id === listaNode.id}
                  <button class="btn tiny" onclick={() => chooseCandidate(c)}>Escoger</button>
                {/if}
                <button class="icon-btn mini" aria-label="Quitar {c.name} de tu lista" onclick={() => toggleLista(listaNode, c)}><X size={13} /></button>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/if}

    {#if sigue}
      {@const IconoSigue = sigue.icono}
      <section class="next-step" aria-labelledby="next-title">
        <p class="eyebrow" id="next-title"><Lightbulb size={12} /> Lo que sigue</p>
        <p>{sigue.texto}</p>
        <div class="next-actions">
          <button class="btn tiny" onclick={sigue.hacer}>{#if IconoSigue}<IconoSigue size={13} />{/if} {sigue.accion}</button>
          {#if 'extra' in sigue && sigue.extra}
            <button class="btn tiny ghost" onclick={sigue.extra.hacer}><Copy size={13} /> {sigue.extra.accion}</button>
          {/if}
        </div>
      </section>
    {/if}
  </aside>
{/if}
