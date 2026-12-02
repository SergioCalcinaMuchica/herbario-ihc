import type { Branch, Brief, Candidate, Card, KnowledgeNode, Session } from "../types";
import { detectBrief, PLANTAS_CUIDADO } from "../brief";
import { card, node, uid } from "../data/factory";
import { buildStressSession, buildTreeDemoSession } from "../data/demos";
import { mergeGenerated, promptSpecies, titleFor } from "../engine/context";
import { buildContent, type Generated } from "../engine/generator";
import { careFor, careParams } from "../engine/cuidados";
import { RECONOCER } from "../data/reconocer";
import { confirmContent, PLANTAS_ID, plantaPorId, type PlantaId } from "../engine/identificar";
import { app, setGenTimer, stopGeneration, stopTimer, streamingNode, toast } from "./state.svelte";
import { activeBranch, activeNode, branchOf, openNode, switchSession } from "./queries";
import { touch } from "./cards";

function applyGenerated(node: KnowledgeNode, content: Generated) {
  node.esencia = content.esencia;
  node.terms = content.terms;
  node.actions = content.actions;
  node.params = content.params;
  node.sections = content.sections;
  node.candidates = content.candidates;
  node.descartes = content.descartes;
  node.criterios = content.criterios;
  node.reconocer = content.reconocer;
  node.rutina = content.rutina;
  node.milestones = content.milestones;
  node.species = content.species || node.species;
  node.cards = mergeGenerated(node.cards, content.cards);
  node.status = "lista";
  node.staleReason = undefined;
  node.stepsDone = [];
  node.done = node.milestones.length;
  touch(node);
}

/**
 * «Lo que sé de ti»: el usuario cambia un dato y las opciones se rehacen en la misma respuesta,
 * sin volver a escribir. La frase del propósito en su mensaje también se actualiza.
 */
export function updateBrief(node: KnowledgeNode, change: Partial<Brief>) {
  const branch = branchOf(node);
  if (!branch) return;
  node.brief = { ...node.brief, ...change };
  if (change.purpose) {
    const frases: Record<string, string> = {
      decorar: "Quiero una planta para decorar mi casa.",
      regalar: "Quiero una planta para regalar.",
      cocinar: "Quiero una planta para cocinar o hacer té.",
    };
    const old = Object.values(frases).find((f) => node.prompt.includes(f));
    if (old) node.prompt = node.prompt.replace(old, frases[change.purpose]);
  }
  // Se conservan las explicaciones que el usuario ya pidió en los datos que siguen iguales.
  const notas = new Map(node.params.filter((p) => p.note).map((p) => [`${p.label}|${p.value}`, p.note]));
  applyGenerated(node, buildContent(node.prompt, branch, node.brief));
  node.params = node.params.map((p) => ({ ...p, note: notas.get(`${p.label}|${p.value}`) ?? p.note }));
  node.discarded = [];
  toast("Actualicé las opciones con tu cambio");
}

export function regenerate(node: KnowledgeNode) {
  const branch = branchOf(node);
  if (!branch) return;
  node.status = "generando";
  node.done = 0;
  applyGenerated(
    node,
    buildContent(node.prompt || node.title, branch, node.brief),
  );
  node.status = "generando";
  node.done = 0;
  startStreaming(node);
  toast("Generando otra versión");
}

export function recalc(node: KnowledgeNode) {
  const branch = branchOf(node);
  if (!branch) return;
  applyGenerated(
    node,
    buildContent(node.prompt || node.title, branch, node.brief),
  );
  toast("Respuesta actualizada");
}

export function reformulate(node: KnowledgeNode) {
  stopGeneration();
  app.composer = node.prompt;
  app.brief = { ...(node.brief ?? {}) };
  app.forkFromId = node.id;
  app.activeNodeId = "";
  app.branchTarget = "new";
  app.newBranchName = "";
  app.assumptionEdits = {};
  app.assumptionOff = {};
  app.leftOpen = false;
  app.rightOpen = false;
  toast(
    "Pregunta copiada. Al enviarla se abre una conversación nueva y la original no cambia.",
  );
}

/* ---------- generación simulada ---------- */

export function resume(node: KnowledgeNode) {
  if (node.status !== "borrador") return;
  startStreaming(node);
  toast("Reanudando desde el corte");
}

export function discardDraft(node: KnowledgeNode) {
  stopTimer();
  const branch = branchOf(node);
  if (!branch) return;
  const index = branch.nodes.findIndex((n) => n.id === node.id);
  branch.nodes = branch.nodes.filter((n) => n.id !== node.id);
  if (!app.composer) app.composer = node.prompt || node.title;
  const neighbour =
    branch.nodes[Math.min(Math.max(index - 1, 0), branch.nodes.length - 1)];
  app.activeNodeId = neighbour?.id ?? "";
  app.branchTarget = neighbour ? "active" : "new";
  toast("Borrador descartado. Tu pregunta sigue en la caja de escritura.");
}

export function newConsultation() {
  stopGeneration();
  app.activeNodeId = "";
  app.forkFromId = "";
  app.composer = "";
  app.brief = {};
  app.branchTarget = "new";
  app.newBranchName = "";
  app.assumptionEdits = {};
  app.assumptionOff = {};
  app.leftOpen = false;
  app.rightOpen = false;
}

/** Respuesta de «Escoger esta»: cómo reconocer la planta en el vivero (subtarea 1.5). */
function recognize(parent: KnowledgeNode, c: Candidate) {
  let branch = app.session.branches.find((b) => b.species === c.scientific);
  if (!branch) {
    app.session.branches.push({
      id: uid("b"),
      name: c.name,
      species: c.scientific,
      closed: false,
      nodes: [],
    });
    branch = app.session.branches[app.session.branches.length - 1];
  }
  branch.closed = false;
  const r = RECONOCER[c.id];
  const why = [
    ...(c.reasons ?? []).filter((x) => x.ok).map((x) => x.text.replace(/\.$/, "")),
    c.fit,
  ];
  const n = node({
    id: uid("n"),
    branchId: branch.id,
    parentId: parent.id,
    title: `Cómo reconocer ${c.name}`,
    species: c.scientific,
    prompt: `Escogí ${c.name}. ¿Cómo la reconozco?`,
    esencia: `${r?.hojas ?? c.fit + "."} En el vivero puede tener otro nombre común, así que fíjate que la etiqueta diga ${c.scientific}.`,
    actions: [
      `Pregunta por ${c.name} y revisa que la etiqueta diga ${c.scientific}`,
      "Compara la forma y el color de sus hojas con la descripción de arriba",
      ...(r ? [`Si dudas, recuerda que se confunde con ${r.confunde}`] : []),
    ],
    params: [
      { label: "Luz", value: c.light },
      { label: "Riego", value: c.water },
      { label: "Tamaño", value: c.size },
      { label: "Mascotas", value: c.pets === "segura" ? "Segura" : c.pets === "toxica" ? "Tóxica" : "Con precaución" },
    ],
    sections: [
      ...(r ? [{ title: "Con qué se confunde", body: `Se puede confundir con ${r.confunde}. ${r.diferencia}` }] : []),
      { title: "Por qué la escogiste", body: why.join("; ") },
    ],
    cards: [],
    reconocer: { name: c.name, scientific: c.scientific },
    brief: { goal: "elegir", purpose: parent.brief?.purpose },
    pinned: true,
    status: "generando",
    milestones: ["Cómo es", "Qué hacer", "Datos"],
    done: 0,
    date: new Date().toISOString().slice(0, 10),
    generatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
  });
  branch.nodes.push(n);
  app.activeNodeId = n.id;
  app.leftOpen = false;
  app.rightOpen = false;
  startStreaming(branch.nodes[branch.nodes.length - 1]);
}

/** «Es esta» al identificar: la respuesta «Es una …» con el nombre decidido (subtarea 3.4). */
function confirmIdentity(parent: KnowledgeNode, p: PlantaId) {
  let branch = app.session.branches.find((b) => b.species === p.scientific);
  if (!branch) {
    app.session.branches.push({ id: uid("b"), name: p.name, species: p.scientific, closed: false, nodes: [] });
    branch = app.session.branches[app.session.branches.length - 1];
  }
  branch.closed = false;
  const otras = (parent.candidates ?? [])
    .map((c) => plantaPorId(c.id))
    .filter((o): o is PlantaId => !!o && o.id !== p.id);
  const c = confirmContent(p, otras);
  const n = node({
    id: uid("n"),
    branchId: branch.id,
    parentId: parent.id,
    title: c.title,
    species: c.species,
    prompt: `Creo que es ${p.una}. ¿Cómo lo confirmo?`,
    esencia: c.esencia,
    actions: c.actions,
    params: c.params,
    sections: c.sections,
    cards: [],
    reconocer: c.reconocer,
    brief: { ...parent.brief, goal: "identificar" },
    pinned: true,
    status: "generando",
    milestones: ["Nombre", "Qué hacer", "Rasgos"],
    done: 0,
    date: new Date().toISOString().slice(0, 10),
    generatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
  });
  branch.nodes.push(n);
  app.activeNodeId = n.id;
  app.leftOpen = false;
  app.rightOpen = false;
  startStreaming(branch.nodes[branch.nodes.length - 1]);
}

export function chooseCandidate(c: Candidate) {
  const parent = activeNode();
  // Al escoger una planta (tarea 1), primero se aprende a reconocerla en el vivero.
  // Al identificar (tarea 3), la candidata ya es su planta y se pasa a sus cuidados.
  if (parent && parent.species !== "Especie por identificar") {
    recognize(parent, c);
    return;
  }
  const planta = plantaPorId(c.id);
  if (parent && planta) {
    confirmIdentity(parent, planta);
    return;
  }
  const constraints =
    parent?.cards.filter((x) => x.type === "preferencia").map((x) => x.text) ??
    [];
  let branch = app.session.branches.find((b) => b.species === c.scientific);
  if (!branch) {
    app.session.branches.push({
      id: uid("b"),
      name: c.name,
      species: c.scientific,
      closed: false,
      nodes: [],
    });
    branch = app.session.branches[app.session.branches.length - 1];
  }
  branch.closed = false;
  // Si conocemos la planta, la respuesta trae su ficha completa de cuidados.
  const care = careFor(c.scientific);
  const n = node({
    id: uid("n"),
    branchId: branch.id,
    parentId: parent?.id,
    title: care?.title ?? `Cuidar ${c.name}`,
    species: c.scientific,
    prompt: `Elegiste ${c.name}. ¿Cómo la cuido en casa?`,
    esencia: care?.esencia ?? `${c.name} encaja porque ${c.fit.toLowerCase()}. La clave: ${c.needs.toLowerCase()}.`,
    actions: care?.actions ?? [
      `Luz: ${c.light.toLowerCase()}`,
      `Riego: ${c.water.toLowerCase()}`,
      "Comprueba el drenaje antes de regar",
    ],
    params: care
      ? careParams(care)
      : [
          { label: "Luz", value: c.light },
          { label: "Agua", value: c.water },
          { label: "Tamaño", value: c.size },
          { label: "Dificultad", value: "●".repeat(c.difficulty) },
        ],
    sections: care
      ? [
          { title: "Qué vigilar", body: care.vigilar },
        ]
      : [
          { title: "Por qué encaja", body: `${c.fit}. ${c.needs}.` },
          {
            title: "Qué vigilar",
            body:
              c.pets === "toxica"
                ? "Manténla fuera del alcance de gatos y perros."
                : "Revisa las hojas nuevas y el drenaje cada semana.",
          },
        ],
    cards: [
      card("hecho", `Elegiste ${c.name} (${c.scientific})`, {
        scope: "hilo",
        source: "usuario",
      }),
      ...(constraints.length
        ? [
            card(
              "preferencia",
              `La elección debía cumplir: ${constraints.join(" · ")}`,
              { scope: "hilo", source: "usuario" },
            ),
          ]
        : []),
      card("supuesto", "La maceta tiene orificio de drenaje", {
        confidence: "alta",
        scope: "hilo",
        detail: "Confírmalo antes de dar por hecho el drenaje.",
      }),
    ],
    status: "lista",
    pinned: true,
    done: 3,
  });
  branch.nodes.push(n);
  app.activeNodeId = n.id;
  app.forkFromId = "";
  app.branchTarget = "active";
  app.newBranchName = "";
  app.leftOpen = false;
  app.rightOpen = false;
  toast(`${c.name} elegida: conversación nueva creada`);
}

export function branchSuggestion(input: string): string {
  return titleFor(input);
}

/** Nombre común de una planta para nombrar la conversación («Helecho», no «Nephrolepis»). */
function nombreComun(scientific: string): string {
  return (
    PLANTAS_CUIDADO.find((p) => p.valor === scientific)?.texto ??
    PLANTAS_ID.find((p) => p.scientific === scientific)?.name ??
    scientific.split(" ")[0]
  );
}

export function send(
  assumptions: { text: string; detail?: string }[] = [],
  opts: { newSpecies?: string } = {},
): boolean {
  const text = app.composer.trim();
  if (!text) return false;
  if (streamingNode()) {
    stopGeneration();
    toast("Detén primero: revisa el borrador o empieza otra consulta.");
    return false;
  }

  const named = promptSpecies(text);
  const parent = activeNode();
  let branch = activeBranch();
  const wantsNew = app.branchTarget === "new" || !branch;
  const parentId = opts.newSpecies
    ? undefined
    : app.forkFromId || (!wantsNew ? parent?.id : undefined);

  if (opts.newSpecies) {
    branch =
      app.session.branches.find((b) => b.species === opts.newSpecies) ??
      undefined;
    if (!branch) {
      branch = {
        id: uid("b"),
        name: opts.newSpecies.split(" ")[0],
        species: opts.newSpecies,
        closed: false,
        nodes: [],
      };
      app.session.branches.push(branch);
    }
    branch.closed = false;
  } else if (
    !wantsNew &&
    branch?.species &&
    branch.species !== "Selección" &&
    branch.species !== "Especie por identificar" &&
    named &&
    named !== branch.species
  ) {
    toast(
      `Estás en ${branch.species}. Abre una conversación de ${named} para no mezclar contextos.`,
    );
    return false;
  }

  if (wantsNew && !opts.newSpecies) {
    const name =
      app.newBranchName.trim() ||
      (named
        ? nombreComun(named)
        : ({ elegir: "Escoger una planta", identificar: "Identificar una planta", cuidar: "Conocer sus cuidados" } as Record<string, string>)[
            app.brief.goal ?? ""
          ] ?? "Nueva planta");
    branch = {
      id: uid("b"),
      name,
      species: named ?? "",
      closed: false,
      nodes: [],
    };
    app.session.branches.push(branch);
    branch = app.session.branches[app.session.branches.length - 1];
  } else if (branch?.closed) {
    toast("Esa conversación está cerrada. Reábrela o crea una nueva.");
    return false;
  }
  if (!branch) return false;

  const brief: Brief = { ...detectBrief(text), ...app.brief };
  const content = buildContent(text, branch, brief);
  if (!branch.species && content.species) branch.species = content.species;
  const nodeTitle =
    content.title ??
    (content.candidates?.length ? "Tres opciones para escoger" : titleFor(text, brief));
  const pre = assumptions.slice(0, 3).map((a) =>
    card("supuesto", a.text, {
      phase: "entrada",
      confidence: "media",
      detail:
        a.detail ??
        "Leído antes de generar. Si es falso, corrígelo: las láminas dependientes quedarán desactualizadas.",
    }),
  );
  const n = node({
    id: uid("n"),
    branchId: branch.id,
    parentId,
    title: nodeTitle,
    species: content.species,
    date: new Date().toISOString().slice(0, 10),
    prompt: text,
    esencia: content.esencia,
    terms: content.terms,
    actions: content.actions,
    params: content.params,
    sections: content.sections,
    cards: mergeGenerated(pre, content.cards),
    candidates: content.candidates,
    descartes: content.descartes,
    criterios: content.criterios,
    reconocer: content.reconocer,
    rutina: content.rutina,
    pinned: !!content.reconocer,
    brief: { ...brief },
    status: "generando",
    milestones: content.milestones,
    done: 0,
    generatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
  });
  branch.nodes.push(n);
  app.activeNodeId = n.id;
  app.forkFromId = "";
  app.branchTarget = "active";
  app.newBranchName = "";
  app.composer = "";
  app.brief = {};
  app.assumptionEdits = {};
  app.assumptionOff = {};
  app.rightOpen = false;
  startStreaming(branch.nodes[branch.nodes.length - 1]);
  return true;
}

function startStreaming(nodeToStream: KnowledgeNode) {
  stopTimer();
  if (!nodeToStream.milestones.length) {
    nodeToStream.milestones = ["Diagnóstico", "Acciones", "Parámetros"];
  }
  // La respuesta ya está visible: el primer hito (diagnóstico) está cumplido.
  if (nodeToStream.esencia && nodeToStream.done === 0) nodeToStream.done = 1;
  nodeToStream.status = "generando";
  setGenTimer(setInterval(() => {
    nodeToStream.done += 1;
    if (nodeToStream.done >= nodeToStream.milestones.length) {
      nodeToStream.status = "lista";
      stopTimer();
      toast("Respuesta completa");
    }
  }, 900));
}



export function loadStressCase() {
  stopTimer();
  app.sessions = [buildStressSession()];
  app.sessionId = "stress";
  app.session = app.sessions[0];
  app.activeNodeId = "st-3-12";
  app.forkFromId = "";
  app.mode = "sesiones";
  app.mapZoom = "lejos";
  app.stress = true;
  app.leftOpen = false;
  app.rightOpen = false;
  toast("Caso de estrés: 200 respuestas y 3.400 notas");
}

export function loadTreeDemo() {
  stopTimer();
  const existing = app.sessions.find((s) => s.id === "tree-demo");
  if (!existing) {
    app.sessions.push(buildTreeDemoSession());
  }
  switchSession("tree-demo", "td-b2b1a");
  app.stress = false;
  app.mapOpen = true;
  toast("Ejemplo de árbol cargado: 35 consultas");
}
