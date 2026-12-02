<script lang="ts">
  // Modo estudio: seguimiento de la mirada con la cámara web (WebGazer.js) para evaluar la interfaz.
  // Se abre solo con «?estudio=1» en la dirección. Todo se procesa y se guarda en esta computadora:
  // el video no se envía a ningún lado y los datos se pierden al cerrar, salvo que se descarguen.
  import { onDestroy, tick } from 'svelte';
  import { activeNode, app, newConsultation, openNode } from '#lib/store.svelte';

  type Etapa = 'consentimiento' | 'camara' | 'calibracion' | 'validacion' | 'precision' | 'grabando' | 'resultados' | 'cerrado';
  /**
   * Cada mirada guarda en qué pantalla estaba (nodo) y en qué parte que se desplaza cayó
   * (la respuesta o el panel derecho), con cuánto se había bajado. Así el mapa de calor de
   * cualquier pantalla se puede dibujar después, alineado con el contenido.
   */
  type Cont = 'lamina' | 'panel' | 'fijo';
  type Muestra = { t: number; x: number; y: number; zona: string; tarea: string; pantalla: string; nodo: string; cont: Cont; desplazamiento: number };
  type Evento = { t: number; tipo: 'clic' | 'mouse'; x: number; y: number; zona: string; tarea: string; pantalla: string; elemento: string };

  let etapa = $state<Etapa>('consentimiento');
  let error = $state('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let wg: any = null;

  /* ---------- Calibración: 9 puntos, 5 clics en cada uno ---------- */
  const PUNTOS = [10, 50, 90].flatMap((y) => [10, 50, 90].map((x) => ({ x, y })));
  const CLICS = 5;
  let clics = $state<number[]>(PUNTOS.map(() => 0));
  const listos = $derived(clics.filter((c) => c >= CLICS).length);

  function clicCalibracion(i: number) {
    // WebGazer aprende solo de cada clic: relaciona dónde están los ojos con el punto que se mira.
    clics[i] = Math.min(CLICS, clics[i] + 1);
    if (clics.every((c) => c >= CLICS)) empezarValidacion();
  }

  /* ---------- Validación: mirar 5 puntos sin hacer clic y medir el error ---------- */
  const VALIDAR = [
    { x: 50, y: 50 },
    { x: 20, y: 25 },
    { x: 80, y: 25 },
    { x: 20, y: 75 },
    { x: 80, y: 75 }
  ];
  let punto = $state(-1);
  let errorPx = $state(0);
  let medidas: number[] = [];

  async function empezarValidacion() {
    etapa = 'validacion';
    // Desde aquí deja de aprender del mouse, para que la mirada no se confunda con el puntero.
    wg.removeMouseEventListeners();
    medidas = [];
    for (let i = 0; i < VALIDAR.length; i++) {
      punto = i;
      const destino = { x: (VALIDAR[i].x / 100) * innerWidth, y: (VALIDAR[i].y / 100) * innerHeight };
      await esperar(700); // tiempo para llevar la mirada al punto
      const fin = performance.now() + 1500;
      while (performance.now() < fin) {
        const p = await wg.getCurrentPrediction();
        if (p) medidas.push(Math.hypot(p.x - destino.x, p.y - destino.y));
        await esperar(100);
      }
    }
    punto = -1;
    const orden = [...medidas].sort((a, b) => a - b);
    errorPx = orden.length ? Math.round(orden[Math.floor(orden.length / 2)]) : 0;
    etapa = 'precision';
  }

  const calidad = $derived(errorPx < 150 ? 'buena' : errorPx < 250 ? 'aceptable' : 'baja');

  /** La imagen de la cámara está arriba a la izquierda y taparía el primer punto: se oculta al calibrar. */
  function irACalibrar() {
    wg.showVideoPreview(false).showPredictionPoints(false);
    etapa = 'calibracion';
  }

  function recalibrar() {
    clics = PUNTOS.map(() => 0);
    wg.clearData();
    wg.addMouseEventListeners();
    etapa = 'calibracion';
  }

  /* ---------- Grabación ---------- */
  // Listas «raw»: se llenan muy seguido al grabar y solo se vuelven a leer al terminar.
  let muestras = $state.raw<Muestra[]>([]);
  let eventos = $state.raw<Evento[]>([]);
  let inicio = 0;
  let segundos = $state(0);
  let reloj: ReturnType<typeof setInterval> | undefined;
  let ultimoMouse = 0;

  const NOMBRE_TAREA: Record<string, string> = {
    elegir: 'Escoger una planta',
    identificar: 'Identificar una planta',
    cuidar: 'Conocer sus cuidados'
  };

  /** Tarea y pantalla en que está el participante, para separar los datos por tarea. */
  function contexto() {
    const n = activeNode();
    const goal = n?.brief?.goal || app.brief.goal || '';
    return { tarea: NOMBRE_TAREA[goal] ?? 'Sin tarea', pantalla: n ? n.title : 'Pantalla de entrada', nodo: n?.id ?? '' };
  }

  /** Partes de la pantalla que se desplazan por su cuenta. Lo demás (barra superior, caja de escritura) queda fijo. */
  const CONTENEDOR: Record<Exclude<Cont, 'fijo'>, string> = { lamina: '.lamina-scroll', panel: '.panel-right' };

  function contenedorEn(x: number, y: number): { cont: Cont; desplazamiento: number } {
    const el = document.elementFromPoint(x, y);
    for (const cont of ['lamina', 'panel'] as const) {
      const c = el?.closest(CONTENEDOR[cont]);
      if (c) return { cont, desplazamiento: Math.round(c.scrollTop) };
    }
    return { cont: 'fijo', desplazamiento: 0 };
  }

  /** Zona de la interfaz que hay en ese punto de la pantalla. */
  function zonaEn(x: number, y: number): string {
    const el = document.elementFromPoint(x, y);
    if (!el) return 'Fuera de la pantalla';
    if (el.closest('.estudio-barra')) return 'Barra del estudio';
    if (el.closest('.composer')) return 'Caja de escritura';
    if (el.closest('.panel-right')) return 'Panel derecho';
    if (el.closest('.panel-left')) return 'Conversaciones';
    if (el.closest('.candidates')) return 'Opciones de plantas';
    if (el.closest('.params-block')) return 'Datos de cuidado';
    if (el.closest('.actions')) return 'Qué hacer';
    if (el.closest('.essence, .criterios, .rutina, .sabido')) return 'Respuesta';
    if (el.closest('.lamina')) return 'Resto de la respuesta';
    if (el.closest('.doors, .empty')) return 'Pantalla de entrada';
    if (el.closest('.topbar')) return 'Barra superior';
    if (el.closest('.ledger, .map-modal, .search')) return 'Ventana abierta';
    return 'Otra parte';
  }

  function alMirar(data: { x: number; y: number } | null) {
    if (!data || etapa !== 'grabando') return;
    const { tarea, pantalla, nodo } = contexto();
    const { cont, desplazamiento } = contenedorEn(data.x, data.y);
    muestras.push({ t: Math.round(performance.now() - inicio), x: Math.round(data.x), y: Math.round(data.y), zona: zonaEn(data.x, data.y), tarea, pantalla, nodo, cont, desplazamiento });
  }

  function alClic(e: MouseEvent) {
    if (etapa !== 'grabando') return;
    const { tarea, pantalla } = contexto();
    const el = e.target as HTMLElement;
    const elemento = (el.closest('button, a, summary, label, input, textarea')?.textContent ?? el.tagName).trim().slice(0, 60);
    eventos.push({ t: Math.round(performance.now() - inicio), tipo: 'clic', x: e.clientX, y: e.clientY, zona: zonaEn(e.clientX, e.clientY), tarea, pantalla, elemento });
  }

  function alMover(e: MouseEvent) {
    if (etapa !== 'grabando') return;
    const ahora = performance.now();
    if (ahora - ultimoMouse < 150) return;
    ultimoMouse = ahora;
    const { tarea, pantalla } = contexto();
    eventos.push({ t: Math.round(ahora - inicio), tipo: 'mouse', x: e.clientX, y: e.clientY, zona: zonaEn(e.clientX, e.clientY), tarea, pantalla, elemento: '' });
  }

  function grabar() {
    // La grabación empieza siempre en la pantalla principal, como si se pulsara «+ Nueva».
    newConsultation();
    wg.showVideoPreview(false).showPredictionPoints(false);
    muestras = [];
    eventos = [];
    inicio = performance.now();
    segundos = 0;
    reloj = setInterval(() => (segundos = Math.round((performance.now() - inicio) / 1000)), 1000);
    etapa = 'grabando';
  }

  function terminar() {
    clearInterval(reloj);
    muestras = [...muestras];
    eventos = [...eventos];
    apagar();
    etapa = 'resultados';
  }

  /* ---------- Resultados ---------- */
  const resumen = $derived.by(() => {
    if (etapa !== 'resultados') return [];
    const porTarea = new Map<string, Muestra[]>();
    for (const m of muestras) porTarea.set(m.tarea, [...(porTarea.get(m.tarea) ?? []), m]);
    return [...porTarea.entries()].map(([tarea, lista]) => {
      const zonas = new Map<string, number>();
      for (const m of lista) zonas.set(m.zona, (zonas.get(m.zona) ?? 0) + 1);
      const primera = lista.find((m) => m.zona === 'Caja de escritura');
      return {
        tarea,
        segundos: Math.round((lista[lista.length - 1].t - lista[0].t) / 1000),
        hastaCaja: primera ? ((primera.t - lista[0].t) / 1000).toFixed(1) : null,
        zonas: [...zonas.entries()]
          .map(([zona, n]) => ({ zona, porcentaje: Math.round((n / lista.length) * 100) }))
          .sort((a, b) => b.porcentaje - a.porcentaje)
      };
    });
  });

  /** Pantallas que vio el participante, en el orden en que las vio, con cuántas miradas tienen. */
  const pantallas = $derived.by(() => {
    if (etapa !== 'resultados') return [];
    const vistas = new Map<string, { nodo: string; pantalla: string; tarea: string; miradas: number }>();
    for (const m of muestras) {
      const clave = m.nodo || 'entrada';
      const v = vistas.get(clave);
      if (v) v.miradas++;
      else vistas.set(clave, { nodo: m.nodo, pantalla: m.pantalla, tarea: m.tarea, miradas: 1 });
    }
    return [...vistas.values()];
  });

  let mapa = $state<{ nodo: string; pantalla: string } | null>(null);
  let lienzo = $state<HTMLCanvasElement>();

  /** Abre la pantalla elegida y dibuja encima su mapa de calor. */
  async function verMapa(p: { nodo: string; pantalla: string }) {
    if (p.nodo) openNode(p.nodo);
    else app.activeNodeId = '';
    mapa = p;
    await tick();
    requestAnimationFrame(dibujar);
  }

  /**
   * Dibuja las miradas de la pantalla del mapa. Las que cayeron en la respuesta o en el panel
   * se corrigen según cuánto se bajó entonces y cuánto está bajado ahora, para que coincidan
   * con el mismo contenido; las que se salen de su parte de la pantalla no se dibujan.
   */
  function dibujar() {
    if (!lienzo || !mapa) return;
    lienzo.width = innerWidth;
    lienzo.height = innerHeight;
    const ctx = lienzo.getContext('2d')!;
    const cajas = {
      lamina: document.querySelector(CONTENEDOR.lamina),
      panel: document.querySelector(CONTENEDOR.panel)
    };
    for (const m of muestras) {
      if ((m.nodo || 'entrada') !== (mapa.nodo || 'entrada')) continue;
      if (m.zona === 'Ventana abierta' || m.zona === 'Barra del estudio') continue;
      let y = m.y;
      if (m.cont !== 'fijo') {
        const caja = cajas[m.cont];
        if (!caja) continue;
        y = m.y + m.desplazamiento - caja.scrollTop;
        const r = caja.getBoundingClientRect();
        if (y < r.top || y > r.bottom) continue;
      }
      const g = ctx.createRadialGradient(m.x, y, 0, m.x, y, 60);
      g.addColorStop(0, 'rgba(220, 40, 20, 0.10)');
      g.addColorStop(1, 'rgba(220, 40, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(m.x - 60, y - 60, 120, 120);
    }
  }

  // Mientras el mapa está abierto, se vuelve a dibujar si se baja por la respuesta o el panel.
  $effect(() => {
    if (!mapa) return;
    const redibujar = () => requestAnimationFrame(dibujar);
    addEventListener('scroll', redibujar, true);
    addEventListener('resize', redibujar);
    return () => {
      removeEventListener('scroll', redibujar, true);
      removeEventListener('resize', redibujar);
    };
  });

  function csv(filas: Record<string, string | number>[]) {
    if (!filas.length) return '';
    const cols = Object.keys(filas[0]);
    const celda = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    return [cols.join(','), ...filas.map((f) => cols.map((c) => celda(f[c])).join(','))].join('\n');
  }

  function descargar(nombre: string, contenido: string) {
    // Se agrega la marca BOM para que Excel lea bien las tildes.
    const url = URL.createObjectURL(new Blob(['﻿' + contenido], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
  }

  const fecha = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

  /* ---------- Cámara ---------- */
  /**
   * WebGazer se carga como script ya empaquetado (static/webgazer/webgazer.js) y no con «import»,
   * porque al prepararlo Vite rompe el modelo de la cara («(void 0) is not a constructor»).
   */
  function cargarWebGazer(): Promise<unknown> {
    const w = (window as unknown as { webgazer?: unknown }).webgazer;
    if (w) return Promise.resolve(w);
    return new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = '/webgazer/webgazer.js';
      s.onload = () => ok((window as unknown as { webgazer: unknown }).webgazer);
      s.onerror = () => mal(new Error('No se pudo cargar webgazer.js'));
      document.head.appendChild(s);
    });
  }

  async function empezar() {
    apagar(); // si quedó una cámara encendida de un intento anterior
    etapa = 'camara';
    error = '';
    try {
      wg = await cargarWebGazer();
      wg.params.faceMeshSolutionPath = '/mediapipe/face_mesh';
      wg.saveDataAcrossSessions(false);
      wg.applyKalmanFilter(true);
      await wg.setRegression('ridge').setGazeListener(alMirar).begin();
      wg.showVideoPreview(true).showFaceOverlay(true).showFaceFeedbackBox(true).showPredictionPoints(true);
    } catch (e) {
      console.error('Modo estudio:', e);
      const detalle = e instanceof Error ? e.message : String(e);
      error = /permission|notallowed|denied/i.test(detalle)
        ? 'El navegador no dio permiso para usar la cámara. Permítelo en el ícono de la cámara de la barra de direcciones y vuelve a intentarlo.'
        : `No se pudo iniciar el seguimiento de la mirada. Detalle: ${detalle}`;
    }
  }

  function apagar() {
    try {
      wg?.pause();
      wg?.end();
      wg?.stopVideo();
    } catch {
      /* ya estaba apagado */
    }
  }

  function cerrar() {
    apagar();
    etapa = 'cerrado';
  }

  const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

  onDestroy(() => {
    clearInterval(reloj);
    apagar();
  });
</script>

<svelte:window onclickcapture={alClic} onmousemove={alMover} />

{#if etapa === 'consentimiento'}
  <div class="estudio-fondo">
    <section class="estudio-caja" aria-labelledby="estudio-titulo">
      <h2 id="estudio-titulo">Modo estudio: seguimiento de la mirada</h2>
      <p>Vamos a usar la cámara para estimar hacia dónde miras mientras usas Herbario. Sirve para mejorar la interfaz.</p>
      <ul>
        <li>El video se procesa solo en esta computadora. No se graba ni se envía a ningún lado.</li>
        <li>Se guarda hacia qué parte de la pantalla miras y dónde haces clic, sin tu nombre.</li>
        <li>Puedes detenerlo cuando quieras con el botón «Terminar».</li>
      </ul>
      <p class="estudio-nota">Antes de empezar: siéntate de frente a la pantalla, con buena luz en la cara y sin luz fuerte detrás. Trata de mover poco la cabeza.</p>
      <div class="estudio-botones">
        <button class="btn primary" onclick={empezar}>Acepto, empezar</button>
        <button class="btn" onclick={cerrar}>No, usar Herbario sin el estudio</button>
      </div>
    </section>
  </div>
{:else if etapa === 'camara'}
  <div class="estudio-fondo transparente">
    <section class="estudio-caja abajo">
      {#if error}
        <p>{error}</p>
        <div class="estudio-botones">
          <button class="btn primary" onclick={empezar}>Intentar de nuevo</button>
          <button class="btn" onclick={cerrar}>Cancelar</button>
        </div>
      {:else}
        <h2>Ubica tu cara en el cuadro</h2>
        <p>Arriba a la izquierda verás la imagen de la cámara. Acomódate hasta que el cuadro se vea verde.</p>
        <button class="btn primary" onclick={irACalibrar}>Mi cara se ve bien, seguir</button>
      {/if}
    </section>
  </div>
{:else if etapa === 'calibracion'}
  <div class="estudio-fondo calibrar">
    <p class="estudio-instruccion">
      Mira cada punto y haz clic en él {CLICS} veces, sin dejar de mirarlo. Puntos listos: {listos} de {PUNTOS.length}.
    </p>
    {#each PUNTOS as p, i (i)}
      <button
        class="estudio-punto"
        class:listo={clics[i] >= CLICS}
        style="left:{p.x}%; top:{p.y}%; opacity:{0.35 + (clics[i] / CLICS) * 0.65}"
        aria-label="Punto {i + 1}"
        disabled={clics[i] >= CLICS}
        onclick={() => clicCalibracion(i)}
      ></button>
    {/each}
  </div>
{:else if etapa === 'validacion'}
  <div class="estudio-fondo calibrar">
    <p class="estudio-instruccion">Ahora solo mira el punto verde, sin hacer clic. Estoy midiendo la precisión.</p>
    {#if punto >= 0}
      <span class="estudio-punto validar" style="left:{VALIDAR[punto].x}%; top:{VALIDAR[punto].y}%"></span>
    {/if}
  </div>
{:else if etapa === 'precision'}
  <div class="estudio-fondo">
    <section class="estudio-caja">
      <h2>Precisión {calidad}</h2>
      <p>La estimación de tu mirada se equivoca en unos <strong>{errorPx} píxeles</strong>. Con más de 250 conviene calibrar de nuevo.</p>
      <p class="estudio-nota">Ahora haz las tareas en Herbario como lo harías normalmente. Al terminar, pulsa «Terminar» abajo a la izquierda.</p>
      <div class="estudio-botones">
        <button class="btn primary" onclick={grabar}>Empezar a grabar</button>
        <button class="btn" onclick={recalibrar}>Calibrar de nuevo</button>
      </div>
    </section>
  </div>
{:else if etapa === 'grabando'}
  <div class="estudio-barra" role="status">
    <span class="estudio-rec" aria-hidden="true"></span>
    Grabando la mirada · {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, '0')}
    <button class="btn tiny" onclick={terminar}>Terminar</button>
  </div>
{:else if etapa === 'resultados'}
  {#if mapa}
    <!-- El mapa no bloquea la pantalla: se puede bajar por la respuesta y el mapa lo sigue. -->
    <canvas class="estudio-lienzo" bind:this={lienzo} aria-hidden="true"></canvas>
    <div class="estudio-barra" role="status">
      Mapa de calor de «{mapa.pantalla}»
      <button class="btn tiny" onclick={() => (mapa = null)}>Volver a los resultados</button>
    </div>
  {:else}
    <div class="estudio-fondo">
      <section class="estudio-caja ancha" aria-labelledby="resultados-titulo">
        <h2 id="resultados-titulo">Resultados del estudio</h2>
        <p class="estudio-nota">Precisión de la calibración: unos {errorPx} píxeles ({calidad}). {muestras.length} estimaciones de la mirada y {eventos.filter((e) => e.tipo === 'clic').length} clics.</p>
        {#each resumen as r (r.tarea)}
          <h3>{r.tarea}</h3>
          <p>
            Duración: {r.segundos} s.
            {#if r.hastaCaja !== null}Primera mirada a la caja de escritura: a los {r.hastaCaja} s.{:else}No miró la caja de escritura.{/if}
          </p>
          <table>
            <thead><tr><th>Zona</th><th>Tiempo mirando</th></tr></thead>
            <tbody>
              {#each r.zonas as z (z.zona)}
                <tr><td>{z.zona}</td><td>{z.porcentaje} %</td></tr>
              {/each}
            </tbody>
          </table>
        {:else}
          <p>No se registró ninguna mirada.</p>
        {/each}
        {#if pantallas.length}
          <h3>Mapas de calor</h3>
          <p class="estudio-nota">Elige una pantalla: se abre y se dibuja encima dónde miró el participante. Puedes bajar por la respuesta y el mapa la sigue.</p>
          <ul class="estudio-pantallas">
            {#each pantallas as p (p.nodo || 'entrada')}
              <li>
                <span><strong>{p.pantalla}</strong> · {p.tarea} · {p.miradas} miradas</span>
                <button class="btn tiny" onclick={() => verMapa(p)}>Ver mapa de calor</button>
              </li>
            {/each}
          </ul>
        {/if}
        <div class="estudio-botones">
          <button class="btn" onclick={() => descargar(`mirada-${fecha()}.csv`, csv(muestras))}>Descargar la mirada (CSV)</button>
          <button class="btn" onclick={() => descargar(`clics-mouse-${fecha()}.csv`, csv(eventos))}>Descargar clics y mouse (CSV)</button>
          <button class="btn primary" onclick={() => (etapa = 'cerrado')}>Cerrar</button>
        </div>
        <p class="estudio-nota">Los datos se pierden al recargar la página. Descárgalos antes de cerrar.</p>
      </section>
    </div>
  {/if}
{/if}
