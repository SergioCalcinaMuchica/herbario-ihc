// Cómo reconocer cada planta candidata en el vivero (subtarea 1.5 del análisis de tareas):
// la forma y el color de sus hojas, y con qué planta se confunde.

export interface Reconocer {
  hojas: string;
  confunde: string;
  diferencia: string;
}

export const RECONOCER: Record<string, Reconocer> = {
  sansevieria: {
    hojas: "Hojas largas, duras y en punta que salen derechas desde la tierra, verdes con franjas horizontales más oscuras y a veces con borde amarillo.",
    confunde: "el aloe",
    diferencia: "El aloe tiene hojas gruesas con dientecitos en el borde. La sansevieria tiene el borde liso.",
  },
  zz: {
    hojas: "Tallos gruesos que salen de la tierra, con hojas brillantes, ovaladas y ordenadas en dos filas, como si fueran de plástico.",
    confunde: "una planta artificial",
    diferencia: "Tócala: las hojas de la ZZ son firmes pero frías y tienen algo de polvo, y en la tierra se ven tallos nuevos enrollados.",
  },
  potos: {
    hojas: "Hojas en forma de corazón, verdes con manchas amarillas o blancas, en tallos largos que cuelgan.",
    confunde: "el filodendro de hoja de corazón",
    diferencia: "El potos tiene hojas más gruesas y con manchas. El filodendro tiene hojas más finas y de un solo verde.",
  },
  peperomia: {
    hojas: "Hojas redondas, gruesas y brillantes, de un verde oscuro, en tallos cortos y firmes.",
    confunde: "el árbol de jade",
    diferencia: "El árbol de jade tiene hojas más pequeñas y carnosas y un tronco que se pone leñoso. La peperomia no forma tronco.",
  },
  cinta: {
    hojas: "Hojas largas y delgadas como cintas, verdes con una franja blanca o crema al centro. Echa tallos de los que cuelgan plantitas nuevas.",
    confunde: "pasto ornamental",
    diferencia: "La cinta tiene hojas más anchas y blandas, y echa plantitas colgantes.",
  },
  palma: {
    hojas: "Varios tallos finos con hojas divididas en muchas hojitas largas, como una palmera pequeña.",
    confunde: "la palma areca",
    diferencia: "La areca crece mucho más alta y sus tallos son amarillentos. La palma de salón es más baja y de tallo verde.",
  },
  cactus: {
    hojas: "No tiene hojas: tallos verdes, gruesos y con espinas.",
    confunde: "una euforbia",
    diferencia: "Si se rompe, la euforbia suelta un líquido blanco que irrita la piel. El cactus no.",
  },
  aloe: {
    hojas: "Hojas gruesas, carnosas y en punta, verde grisáceo con dientecitos en el borde, que salen en roseta.",
    confunde: "el agave",
    diferencia: "El agave tiene una espina dura en la punta de cada hoja y hojas más secas por dentro.",
  },
  lavanda: {
    hojas: "Hojas finas y alargadas de color verde grisáceo, con espigas de flores moradas. Huele al frotarla.",
    confunde: "el romero",
    diferencia: "El romero tiene hojas como agujas, más verdes, y huele distinto. La lavanda tiene hojas más suaves y grises.",
  },
  orquidea: {
    hojas: "Dos o tres hojas anchas y gruesas que salen de la base, raíces gruesas que se ven fuera de la maceta y una vara larga con flores.",
    confunde: "otras orquídeas más difíciles",
    diferencia: "La que buscas tiene hojas anchas y planas. Si las hojas son finas y largas, es otra orquídea que pide más cuidado.",
  },
  anthurium: {
    hojas: "Hojas en forma de corazón, verde oscuro y brillante, con una flor roja que parece de cera y una espiga amarilla al centro.",
    confunde: "el espatifilo",
    diferencia: "El espatifilo tiene la flor blanca y las hojas más alargadas. El anturio tiene la flor roja y brillante.",
  },
  violeta: {
    hojas: "Hojas redondas y peludas, como de terciopelo, en roseta baja, con flores pequeñas moradas, rosadas o blancas.",
    confunde: "la gloxinia",
    diferencia: "La gloxinia tiene hojas y flores mucho más grandes, con forma de campana.",
  },
  haworthia: {
    hojas: "Hojas pequeñas, duras y en punta, en roseta, con rayas blancas en relieve por fuera.",
    confunde: "un aloe pequeño",
    diferencia: "La haworthia es más pequeña y dura, y sus rayas blancas se sienten al tocarlas.",
  },
  echeveria: {
    hojas: "Roseta abierta como una flor, con hojas carnosas y lisas de color verde azulado.",
    confunde: "la siempreviva",
    diferencia: "La siempreviva tiene hojas más finas y en punta, y forma muchas rosetas pequeñas juntas.",
  },
  sempervivum: {
    hojas: "Rosetas pequeñas y apretadas con hojas en punta, a veces con la punta rojiza, que forman grupos.",
    confunde: "la echeveria",
    diferencia: "La echeveria forma una sola roseta más grande y abierta, con hojas más gruesas.",
  },
  albahaca: {
    hojas: "Hojas verdes, brillantes y algo abombadas, que huelen fuerte al frotarlas.",
    confunde: "la menta",
    diferencia: "La menta tiene hojas con borde dentado y más arrugadas, y huele fresco. La albahaca huele dulce.",
  },
  menta: {
    hojas: "Hojas arrugadas con el borde dentado y tallos de forma cuadrada. Huele fresco al frotarla.",
    confunde: "la hierbabuena de otra variedad",
    diferencia: "Para cocinar sirven las dos. Frota una hoja: si huele fresco y dulce, es la que buscas.",
  },
  romero: {
    hojas: "Hojas finas como agujas, verde oscuro por arriba y blanquecinas por abajo, en tallos leñosos.",
    confunde: "la lavanda",
    diferencia: "La lavanda tiene hojas más suaves y grises. El romero tiene hojas como agujas y huele a cocina.",
  },
};

/** Datos que rompen una suposición común, para «Quizá no lo sabías». */
export const SORPRESAS: Record<string, string> = {
  palma: "Parece una palmera de playa, pero es de interior y prefiere la sombra al sol directo.",
  cinta: "Sus plantitas colgantes se pueden cortar y plantar para tener una planta nueva.",
  albahaca: "Si le cortas las flores apenas salen, sus hojas siguen tiernas y con más sabor.",
  zz: "Guarda agua en sus raíces gruesas, por eso aguanta un mes sin riego.",
  orquidea: "No se riega echando agua encima: se remoja la maceta unos minutos y se deja escurrir.",
  haworthia: "Aunque parece un aloe pequeño, no pincha y no le hace daño a las mascotas.",
};
