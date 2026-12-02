# Cambios por regla

Reglas tomadas de `documentacion/reglas.typ` (Johnson, *Designing with the Mind in Mind*).

## Capítulo 1 · Our Perception is Biased

### Regla 1.2

**Regla.** Comprender los objetivos de los usuarios y asegurar que la información necesaria esté disponible, sea prominente y se relacione claramente con dichos objetivos.

**Pantalla.** Pantalla de entrada "¿Qué quieres entender hoy?".

**Problema.** Las cuatro opciones de la entrada no correspondían a las tareas del usuario. Faltaba conocer los cuidados de la planta, y había dos opciones que la interfaz no cubre (Resolver un problema y No sé qué pedir).

**Cambio.** Ahora la entrada tiene tres opciones, una por tarea. Son Escoger una planta, Identificar una planta y Conocer sus cuidados, con textos de ayuda sencillos y sin términos de botánica.

### Regla 1.5

**Regla.** No diseñar pantallas de información ambiguas.

**Pantalla.** Cabecera de la respuesta (arriba a la derecha de la lámina).

**Problema.** Los tres botones de la cabecera eran solo íconos, sin texto. El de fijar era el más confuso, porque cuando la respuesta ya estaba fijada mostraba un alfiler tachado, y se podía entender que no estaba fijada.

**Cambio.** Cada botón muestra ahora el ícono y un texto. El botón de fijar dice Fijado o No fijado, y su alfiler se ve relleno cuando la respuesta está fijada y solo con contorno cuando no lo está. Los otros dos dicen Otra versión y Descargar.

### Regla 1.1

**Regla.** Mantener la consistencia ubicando controles e información en las mismas posiciones a través de las páginas, utilizando los mismos colores, fuentes y sombreados.

**Pantalla.** Barra superior y pie del panel "Tu jardín".

**Problema.** Los botones Historial y Árbol aparecían en dos lugares, en la barra superior y en el pie del panel izquierdo, con distinto tamaño y estilo. Con dos copias distintas, el usuario podía pensar que hacían cosas diferentes o no saber dónde buscarlos.

**Cambio.** Se quitaron del pie del panel. Historial y Árbol quedan solo en la barra superior, junto a Buscar.

### Regla 1.5 (íconos de los datos de cuidado)

**Regla.** No diseñar pantallas de información ambiguas.

**Pantalla.** Bloque "Datos de cuidado" de la respuesta.

**Problema.** Cuando un dato no tenía un ícono propio, se mostraba una hoja. Por eso Riego, Mascotas y Espacio, que son datos distintos, tenían el mismo dibujo, y el ícono no ayudaba a diferenciarlos. Lo mismo pasaba con Drenaje, Abono, Temperatura y Porte.

**Cambio.** Cada dato tiene ahora un ícono que corresponde a lo que significa. Riego y Agua muestran una gota, Mascotas una huella, Espacio, Tamaño y Porte una regla, Abono un frasco, Temperatura un termómetro y Drenaje una flecha hacia abajo. La hoja queda solo para los datos que no tienen un ícono propio.

## Capítulo 2 · Our Vision is Optimized to See Structure

### Regla 2.5

**Regla.** Presentar la información compleja utilizando estructuras simétricas (Simetría/Prägnanz), como tablas, para reducir la complejidad visual de la escena, facilitar el escaneo de datos y ayudar al cerebro a encontrar el orden.

**Pantalla.** Tarjetas de plantas candidatas en la respuesta de escoger una planta.

**Problema.** Los datos de cada planta estaban en etiquetas pequeñas con un ícono y sin nombre, que se acomodaban en filas de distinto largo. Para comparar las tres plantas había que leer cada tarjeta por separado.

**Cambio.** Cada tarjeta tiene ahora una tabla corta con las mismas filas y en el mismo orden (Luz, Riego, Tamaño y Mascotas). Las tablas quedan a la misma altura en las tres tarjetas, así que cada dato se compara de un vistazo.

### Regla 2.2

**Regla.** Aplicar formatos visuales idénticos (Similitud), como texto en negrita, colores o formas específicas, para que los usuarios perciban rápidamente elementos relacionados como un grupo distinto.

**Pantalla.** Bloque "Datos de cuidado" de la respuesta.

**Problema.** Los cuatro datos (Luz, Riego, Mascotas y Espacio) son del mismo tipo, pero cada uno tenía un borde y un fondo de otro color. Eso hacía pensar que eran cosas de distinta clase o que alguno era más importante.

**Cambio.** Los cuatro datos tienen ahora el mismo borde y el mismo fondo, así que se leen como un solo grupo.

### Regla 2.8

**Regla.** No usar cuadros de agrupación o líneas divisorias innecesarias para separar controles si el espaciado es suficiente.

**Pantalla.** Lista "Qué hacer" de la respuesta.

**Problema.** Cada paso de la lista tenía una línea divisoria debajo, aunque el número en círculo y el espacio entre pasos ya los separaban. Las líneas agregaban ruido visual sin dar información.

**Cambio.** Se quitaron las líneas entre los pasos. Ahora los pasos se separan solo con el espacio y su número.

## Capítulo 3 · We Seek and Use Visual Structure

### Regla 3.6

**Regla.** No presentar datos o listas como párrafos de texto en prosa sin estructura. Se apoya en la regla 3.1, que pide usar viñetas y listas numeradas para facilitar el escaneo visual.

**Pantalla.** Secciones desplegables "Por qué" y "Qué vigilar" de la respuesta.

**Problema.** Cada sección juntaba varias ideas distintas en un solo párrafo, unidas con punto y coma. Por ejemplo, dos avisos sobre dos plantas distintas se leían como una sola oración.

**Cambio.** Cuando el texto tiene varias ideas, se muestra como una lista con viñetas, una idea por línea. Si tiene una sola idea, sigue como párrafo.

### Regla 3.7

**Regla.** No incluir "ruido" repetitivo e innecesario en los resultados de búsqueda o en las opciones de enlaces.

**Pantalla.** Ventana Buscar.

**Problema.** Al buscar en "Este jardín", cada resultado repetía el nombre del jardín, aunque todos eran del mismo. Además, cada fila tenía una flecha a la derecha que no agregaba información, porque toda la fila ya se podía abrir.

**Cambio.** El nombre del jardín se muestra solo al buscar en "Todos los jardines", que es cuando ayuda a diferenciar los resultados. También se quitó la flecha de cada fila.

## Capítulo 4 · Our Color Vision is Limited

### Regla 4.8

**Regla.** No usar pares de colores que las personas daltónicas no pueden distinguir (rojo oscuro vs. negro, rojo oscuro vs. verde oscuro, azul vs. púrpura, verde claro vs. blanco). Se apoya en la regla 4.3, que pide usar el color junto con otras señales visuales, y en la 4.5, que pide revisar la pantalla con un simulador de daltonismo.

**Pantalla.** Tarjetas de plantas candidatas, fila "Mascotas".

**Problema.** "Segura" se mostraba en verde oscuro y "Tóxica" en rojo oscuro, sin otra señal. En la simulación de deuteranopía, los dos se ven del mismo verde oliva, así que el aviso de que la planta es tóxica para la mascota pierde fuerza.

**Cambio.** Cada valor lleva ahora un ícono con forma distinta. Segura tiene una marca de visto, Con precaución un círculo con signo de exclamación y Tóxica un triángulo de advertencia. La diferencia se nota por la forma aunque no se distinga el color.

### Regla 4.7

**Regla.** No utilizar diferencias de color muy sutiles o pálidas. Se apoya en la regla 4.2, que pide asegurar un alto contraste.

**Pantalla.** Textos de ejemplo de la barra de escritura y del buscador del panel "Tu jardín".

**Problema.** El texto de ejemplo ("Describe tu espacio, luz, riego o si hay mascotas…") era tan pálido que su contraste con el fondo era de 3,4 a 1, por debajo del 4,5 a 1 recomendado. Ese texto le indica al usuario qué escribir, así que debe leerse bien.

**Cambio.** Se oscureció el color de los textos de ejemplo (de #9a826c a #836a56). Ahora el contraste es de 4,7 a 1 y el texto sigue viéndose más claro que lo que escribe el usuario.

## Capítulo 5 · Our Peripheral Vision is Poor

### Regla 5.6

**Regla.** No usar el color rojo para información que no sea de error, a menos que existan convenciones específicas que lo dicten.

**Pantalla.** Franja "Asumí algo que no me dijiste", bloque "Tu mensaje" y aviso de mascotas debajo de las plantas candidatas.

**Problema.** Los tres usaban rojo o rosado rojizo (borde, ícono o etiqueta), aunque ninguno es un error. La franja hace una pregunta, "Tu mensaje" repite lo que escribió el usuario y el aviso es una precaución. Con tanto rojo, el color dejaba de servir para señalar lo que sí es grave, como una planta tóxica.

**Cambio.** La franja de supuestos y el aviso de mascotas pasaron a ámbar, que llama la atención sin sugerir un error. "Tu mensaje" pasó a un tono café neutro. El rojo queda para los riesgos y los errores.

### Regla 5.3

**Regla.** Utilizar símbolos de error (como ! o X) para mejorar la visibilidad.

**Pantalla.** Aviso de mascotas debajo de las plantas candidatas.

**Problema.** El aviso recomienda confirmar con un veterinario si una planta es tóxica, pero era solo texto, sin ningún símbolo, y se confundía con el resto de la página.

**Cambio.** El aviso lleva delante un triángulo de advertencia, el mismo que acompaña a "Tóxica" en las tarjetas. Así resalta y se relaciona con ese dato.

### Regla 5.7

**Regla.** No usar mensajes emergentes modales del sistema a menos que el programa vaya a fallar gravemente o haya riesgo vital.

**Pantalla.** Historial, pestaña Heredado, botón "Quitar" de un dato del usuario.

**Problema.** Al quitar un dato aparecía la ventana de confirmación del navegador, que bloquea toda la página y aparece lejos del botón, por una acción que no es grave.

**Cambio.** La confirmación aparece dentro del mismo dato, en el lugar del botón. Pregunta "¿Quitar este dato?" y ofrece "Sí, quitar" y "No".

### Regla 5.8

**Regla.** No usar movimientos o parpadeos prolongados en la pantalla, ya que se vuelven una molestia consciente.

**Pantalla.** Vista Árbol.

**Problema.** El punto que marca la respuesta actual parpadeaba sin parar mientras el Árbol estaba abierto. El movimiento atraía la mirada una y otra vez mientras el usuario leía los títulos, sin avisar nada nuevo.

**Cambio.** El punto queda fijo. La respuesta actual se sigue reconociendo por el punto y por su título en negrita y en verde.

## Capítulo 6

### Regla 6.6 (con apoyo de la 6.1)

**Regla.** No usar vocabulario poco común, desconocido o jerga técnica. La 6.1 pide además un vocabulario restringido y consistente.

**Pantalla.** Todas: respuesta, panel izquierdo, caja de escritura, Contexto, Historial, Buscar, Árbol y avisos breves.

**Problema.** La interfaz usaba palabras del código ("carta", "hilo", "ámbito", "global", "heredado", "linaje", "lámina") y llamaba a una misma cosa de varias formas ("hilo", "línea" y "rama" para una conversación). La misma elección de alcance tenía dos juegos de nombres.

**Cambio.** Se usan pocas palabras y siempre las mismas:
- "Carta" pasa a "Nota".
- "Hilo", "línea" y "rama" pasan a "conversación" ("Conversación nueva", "Todas las conversaciones").
- "2 líneas" pasa a "2 continuaciones".
- El estado "Lista" pasa a "Completa".
- Se quita la etiqueta "Herbario" que aparecía como modelo de cada respuesta.
- "Heredado" y "Revisar herencia" pasan a "De otras respuestas" y "Ver de dónde vienen".
- "Ámbito: hilo, especie o global" pasa a "Se aplica a: esta conversación, esta planta o siempre", igual que en el recuadro de las palabras con "?".
- "Reformular" pasa a "Editar mi pregunta".
- En el Árbol, "linaje", "raíz", "bifurcación" y "consulta" pasan a "respuestas", "conversaciones" y "continuaciones".
- "Supuestos" pasa a "suposiciones", con singular correcto ("1 suposición").
- Los avisos breves dejan de decir "lámina", "versionado", "ámbito" y "rama".

### Regla 6.4 (con apoyo de la 6.6)

**Regla.** Minimizar la cantidad de texto en prosa y reducir a la mitad las instrucciones en la interfaz. La 6.6 pide no usar jerga técnica.

**Pantalla.** Encabezado de la respuesta, después de "Otra versión" o de actualizar una respuesta desactualizada.

**Problema.** Aparecía la etiqueta "v3 → v4 · síntesis actualizada · 3 → 5 pasos". Usaba lenguaje de programador, el número de versión no permitía volver a la anterior y además subía con acciones que el usuario no relaciona con una versión nueva. El aviso breve "Respuesta actualizada" y el cambio de "Desactualizada" a "Completa" ya muestran que la respuesta cambió.

**Cambio.** Se quitó la etiqueta. El botón "Recalcular" pasa a "Actualizar respuesta".

### Regla 6.4 (instrucciones)

**Regla.** Minimizar la cantidad de texto en prosa y reducir a la mitad las instrucciones en la interfaz.

**Pantalla.** Contexto de la respuesta, aviso de la caja de escritura, Historial y Árbol.

**Problema.** Varias instrucciones eran largas o repetían lo que ya se ve: "Tu mensaje está arriba, siempre visible.", "registro, no chat", "Confirmar o corregir versiona y marca dependientes como desactualizadas.", "El borde olivo marca tu posición." y dos frases largas en el aviso de la caja de escritura.

**Cambio.** Cada instrucción queda en una frase corta o se quita:
- Contexto queda en "Tus datos, lo que la IA supuso y lo que propuso."
- El encabezado del Historial ya no dice "registro, no chat".
- El pie del Historial dice "Si corriges una suposición, se marcan las respuestas que dependen de ella."
- El pie del Árbol dice "Haz clic en una respuesta para abrirla."
- El aviso de la caja de escritura dice "Lo que generes abre una conversación nueva." o "La respuesta original no cambia."

### Regla 6.12

**Regla.** No centrar párrafos de múltiples líneas.

**Pantalla.** Entrada "¿Qué quieres entender hoy?".

**Problema.** El texto debajo del título estaba centrado y ocupaba dos líneas, lo que obliga a buscar el inicio de la segunda línea. Además decía "botánica" y "prompt".

**Cambio.** El texto queda en una sola línea: "No necesitas saber de plantas. Cuéntame lo que ves y te pregunto lo que falte."

## Capítulo 7

### Regla 7.5

**Regla.** Mostrar los términos de búsqueda introducidos en la página de resultados.

**Pantalla.** Buscar.

**Problema.** Los resultados mostraban un trozo del texto, pero la palabra buscada no se distinguía. El usuario tenía que leer cada línea para saber dónde aparecía y por qué salió ese resultado.

**Cambio.** La palabra buscada se resalta con fondo ocre y en negrita en el título y en el trozo de texto de cada resultado.

### Regla 7.8

**Regla.** Proveer migas de pan como recordatorios en jerarquías que tengan más de dos niveles de profundidad.

**Pantalla.** Barra superior, en una respuesta que continúa a otra.

**Problema.** Las respuestas llegan a tres niveles (respuesta, continuación y continuación de la continuación), pero la barra superior solo mostraba "conversación › respuesta actual". Se saltaba los niveles del medio y no se podía hacer clic en ninguno.

**Cambio.** La barra superior muestra el camino completo, "conversación › respuestas anteriores › respuesta actual". Cada respuesta anterior está subrayada y lleva a ella con un clic. La actual va en negrita.

### Regla 7.13

**Regla.** No poner llamadas a la acción que compitan entre sí en una sola página.

**Pantalla.** Respuesta, panel izquierdo e Historial.

**Problema.** En la pantalla de la respuesta había hasta seis botones rojos a la vez: "Nueva", "Confirmar", tres "Elegir esta" y "Generar". Con el mismo peso, ninguno destacaba como la acción principal.

**Cambio.** "Nueva", "Confirmar" y "Elegir esta" pasan a botones normales con borde. Solo "Generar" queda rojo, y se enciende cuando hay algo escrito. Los botones que aparecen solos en un aviso, como "Actualizar respuesta" o "Reanudar", siguen rojos porque en ese momento son la única acción.

## Capítulo 8

### Regla 8.3

**Regla.** Utilizar ayudas de memoria externas que indiquen lo que el usuario ya hizo, y permitirle marcar objetos para seguir su progreso.

**Pantalla.** Respuesta, bloque "Qué hacer".

**Problema.** Los pasos eran una lista numerada que no se podía marcar. Son tareas que el usuario hace con la planta en la mano y en distintos momentos, así que al volver tenía que recordar por cuál iba.

**Cambio.** Cada paso tiene una casilla. El paso marcado se ve tachado y más claro, y junto al título dice cuántos van, por ejemplo "1 de 4 hechos". Lo marcado se guarda y sigue ahí al volver a la respuesta. Si la respuesta se vuelve a generar, las marcas se borran porque los pasos pueden cambiar.

### Regla 8.2

**Regla.** Hacer que los cambios importantes en pantalla sean muy evidentes, para vencer la ceguera al cambio.

**Pantalla.** Respuesta desactualizada, después de tocar "Actualizar respuesta".

**Problema.** Al tocar el botón, el aviso de arriba desaparecía y el contenido cambiaba sin ninguna marca. La única señal era el aviso breve de abajo, lejos de donde el usuario miraba y por pocos segundos.

**Cambio.** En el mismo lugar del aviso aparece uno verde que dice "La respuesta se actualizó con tus cambios." Se queda hasta que el usuario lo cierra o abre otra respuesta.

### Regla 8.8

**Regla.** No obligar al usuario a pensar detenidamente en la herramienta en lugar de su tarea principal.

**Pantalla.** Historial, menú "Más" o "Ajustar" de cada nota.

**Problema.** El botón "Se aplica a: esta conversación" cambiaba de opción con cada clic, en ciclo. El usuario no veía las tres opciones juntas y tenía que tocar varias veces y adivinar cuál venía después.

**Cambio.** Bajo el título "Se aplica a" se muestran las tres opciones, "Esta conversación", "Esta planta" y "Siempre", con la elegida marcada con un visto. Un clic elige directamente la que se quiere.

## Rediseño según los comentarios de la profesora

### Regla 8.1

**Regla.** Diseñar el software de manera que pase desapercibido en el fondo y permita a los usuarios enfocarse en su tarea.

**Pantalla.** Toda la interfaz.

**Problema.** La lista de respuestas anteriores ocupaba siempre la izquierda de la pantalla, con su buscador, pestañas y resúmenes. Casi nunca se usa mientras se hace una tarea, pero competía con la respuesta y hacía que la pantalla se sintiera cargada.

**Cambio.** La lista se abre como un cajón con el botón "Conversaciones" de la barra superior y se cierra al elegir una respuesta, al tocar fuera o con Esc. Al lado queda el botón "Nueva" para empezar otra conversación sin abrir el cajón.

### Reglas 1.2 y 8.6

**Regla.** Comprender los objetivos de los usuarios y asegurar que la información necesaria esté disponible, sea prominente y se relacione con ellos (1.2). Proveer indicadores de progreso para mostrar qué tan cerca está el usuario de completar la tarea (8.6).

**Pantalla.** Pantalla de respuesta, nuevo panel derecho.

**Problema.** Las plantas candidatas estaban dentro de la respuesta, entre el texto y los pasos, así que para compararlas había que bajar y se perdía de vista la explicación. Además, el usuario no veía en qué parte de su tarea estaba ni qué le faltaba.

**Cambio.** El centro queda para construir el conocimiento (la respuesta, los pasos y el porqué). A la derecha, el panel "Tu tarea" muestra los pasos de la tarea elegida, sacados del análisis de tareas (por ejemplo, para escoger una planta: contar cómo es tu espacio, contar cuánto tiempo le das, comparar las opciones y escoger una), con los hechos marcados y el actual resaltado. Debajo están las opciones del paso actual, como las tres plantas candidatas con su tabla, "Elegir esta" y "Cambiar". En la respuesta queda un aviso de que las opciones están en el panel.

### Reglas 1.3 y 8.7

**Regla.** Apoyarse en la preparación mental del usuario (1.3). Diseñar sistemas que recuerden los pasos finales tras lograr el objetivo, o idealmente automatizarlos (8.7).

**Pantalla.** Panel derecho, bloque "Lo que sigue".

**Problema.** Al terminar una respuesta, el usuario tenía que saber por su cuenta qué hacer después. El análisis de tareas ya dice cuál es el siguiente paso (por ejemplo, anotar el nombre de la etiqueta antes de ir al vivero, o comparar los cuidados con cómo la cuida hoy), pero la interfaz no lo usaba.

**Cambio.** El panel se adelanta y propone el paso siguiente de la tarea con un botón. Al comparar opciones, ofrece preguntar en qué se diferencian dos de ellas. Al escoger una, recuerda anotar el nombre de la etiqueta y lo copia. Al identificar, ofrece pasar a sus cuidados. En los cuidados, lleva a "Preguntar ¿Por qué?", luego propone contar cómo la cuida hoy y al final fijar la respuesta. Cuando la propuesta es escribir algo, el botón solo deja la frase empezada en la caja de escritura (como "Hasta ahora la riego cada "), y el usuario la termina y decide si la envía.

### Regla 5.4

**Regla.** Usar color, grosor de fuente o formas distintivas para que la información importante resalte.

**Pantalla.** Caja de escritura, abajo en el centro.

**Problema.** La caja de escritura se veía como una tarjeta más, del mismo color que el resto, y el texto de ejemplo era lo único que indicaba que ahí se escribía. La profesora no notó cuál era la caja de entrada de texto.

**Cambio.** La caja tiene un borde de color más grueso y, dentro, un campo blanco con su propio borde, más alto y con letra más grande. Encima lleva la etiqueta visible "Escribe aquí tu pregunta" con un ícono de lápiz.

### Tarea "Escoger una planta" según el análisis de tareas (reglas 7.6, 4.3, 3.1 y 6.1)

**Regla.** Guiar a los usuarios hacia sus metas con embudos de proceso (7.6). Usar el color junto con otras señales (4.3). Presentar la información en listas (3.1). Usar un vocabulario simple y siempre el mismo (6.1).

**Pantalla.** Entrada, preguntas de la caja de escritura, panel derecho y respuesta "Cómo reconocer".

**Problema.** El recorrido de "Escoger una planta" no seguía el Plan 1 del análisis de tareas. No preguntaba para qué era la planta, hacía las mismas preguntas aunque fuera un regalo, las candidatas no decían por qué encajaban con la casa del usuario y "Elegir esta" saltaba directo a los cuidados, que es otra tarea. Además, la tarea se llamaba a veces "Elegir" y a veces "Escoger".

**Cambio.**
- Al entrar por "Escoger una planta", la caja queda vacía y la IA pregunta primero para qué la quiere (decorar, regalar o cocinar). La respuesta se escribe como la primera frase del mensaje.
- Si es para su casa, pregunta si le llega el sol directo (y enseña a comprobarlo con la sombra al mediodía) y si hay gatos o perros. Si es para regalar, solo pregunta si debe tener flores.
- Cada candidata muestra por qué encaja (con un visto) o no del todo (con un círculo de aviso), y una puede traer "Quizá no lo sabías". Debajo está "Descarté N plantas que quizá conocías", con el motivo de cada una.
- Si es para cocinar, salen hierbas, y si el lugar no tiene sol la respuesta lo avisa desde la primera frase.
- "Escoger esta" abre "Cómo reconocer…", con la forma y el color de sus hojas, el nombre que debe decir la etiqueta, "Con qué se confunde" y el bloque "Cuando la tengas en casa", desde donde el usuario decide cuándo pasar a sus cuidados.
- La tarea se llama "Escoger" en todas partes, y el panel derecho ya no muestra la etiqueta "Tu tarea".

## Lámina menos cargada

### Regla 8.1 (suposiciones)

**Regla.** Diseñar el software de manera que pase desapercibido y permita enfocarse en la tarea.

**Pantalla.** Respuesta y panel derecho.

**Problema.** La franja amarilla "Asumí 2 cosas que no me dijiste", con su borde punteado y tres botones, estaba en medio de la lectura, entre la respuesta y los pasos, y cortaba el texto.

**Cambio.** La franja pasa al panel derecho, debajo de "Lo que sigue", con el texto arriba y los botones "Confirmar" y "Corregir" debajo. Es algo que el usuario decide, como las opciones, y el centro queda para la respuesta. Si la respuesta no tiene una tarea conocida pero sí suposiciones, el panel aparece solo con ellas.

### Regla 8.8

**Regla.** No obligar al usuario a pensar detenidamente en la herramienta en lugar de su tarea principal.

**Pantalla.** Final de la respuesta.

**Problema.** Debajo de cada respuesta estaban el bloque "Contexto de esta respuesta" y los enlaces "Ver las tres voces", "Editar mi pregunta" y "Restaurar términos". Hablan de cómo funciona la herramienta y no de la planta, y alargaban la respuesta.

**Cambio.** El bloque de contexto se quitó de la respuesta; esa información sigue en el Historial de la barra superior. "Editar mi pregunta" y "Restaurar palabras difíciles" pasan a un menú "Más" en el encabezado de la respuesta.

### Reglas 3.2 y 6.4

**Regla.** Crear una jerarquía visual para que el usuario se enfoque en lo relevante (3.2). Reducir el texto y las instrucciones de la interfaz (6.4).

**Pantalla.** Encabezado de la respuesta.

**Problema.** El encabezado repetía la fecha dos veces, mostraba siempre "Completa", contaba las continuaciones (que ya están en el Árbol) y repetía "Desde: …", que ya se ve en las migas de pan. Además tenía tres botones con texto al lado del título.

**Cambio.** Queda el título y debajo una sola línea con la fecha. El estado solo aparece cuando la respuesta no está completa (generando, detenida o desactualizada). Al lado del título quedan "Fijado" y un menú "Más" con "Otra versión", "Descargar", "Editar mi pregunta" y "Restaurar palabras difíciles".

### Regla 2.8 (tu mensaje)

**Regla.** No usar cuadros de agrupación innecesarios si el espaciado basta.

**Pantalla.** Respuesta, bloque "Tu mensaje".

**Problema.** El mensaje del usuario estaba en una caja grande con ícono, etiqueta y borde. Ocupaba casi lo mismo que la respuesta, aunque el usuario ya sabe lo que escribió.

**Cambio.** El mensaje queda en una sola línea en gris bajo el título: "Preguntaste: …", sin caja ni ícono.

### Regla 5.4 (letra capital)

**Regla.** Usar color, grosor o formas distintivas solo para lo que debe resaltar.

**Pantalla.** Respuesta, primer párrafo.

**Problema.** La primera letra de la respuesta era una capital grande en rojo. Era decorativa, pero era lo que más llamaba la atención de toda la pantalla y competía con los avisos que sí importan.

**Cambio.** Se quitó la letra capital. La respuesta sigue en letra más grande que el resto, así que se reconoce como lo principal.

### Regla 2.8 (recuadros)

**Regla.** No usar cuadros de agrupación o líneas divisorias innecesarias si el espaciado es suficiente.

**Pantalla.** Respuesta.

**Problema.** Casi todo tenía su propio recuadro: la fecha, el aviso de que las opciones están en el panel y cada sección desplegable, que además tenía un borde de color distinto (verde, ámbar, morado o rojo) sin significar nada. Cuando todo tiene borde, nada resalta.

**Cambio.** La fecha y el aviso del panel quedan como texto simple. Las secciones desplegables ("Qué vigilar", "Con qué se confunde" y otras) quedan como títulos con su flecha, separados por espacio, sin caja ni color. Solo conservan recuadro los datos de cuidado, que se pueden tocar.

### Regla 5.5

**Regla.** Usar los métodos fuertes para llamar la atención solo con cautela y para mensajes importantes.

**Pantalla.** Caja de escritura, al ver una respuesta anterior.

**Problema.** El aviso rosado "Estás en una respuesta anterior. Lo que generes abre una conversación nueva." estaba siempre encima de la caja de escritura, con borde, fondo de color y dos líneas, aunque el usuario solo estuviera leyendo. Llamaba la atención todo el tiempo y el usuario aprendía a ignorarlo.

**Cambio.** El aviso aparece solo cuando el usuario empieza a escribir, que es cuando le sirve, y en una sola línea discreta, sin caja.

### Detalles del panel, las preguntas y el Historial (reglas 6.6, 7.6 y 2.11)

**Pantalla.** Preguntas de la caja de escritura, panel derecho y Historial.

**Problema.** Al terminar las preguntas, el aviso decía "Genera cuando quieras; lo que no hayas marcado aparecerá como suposición editable.", que suena a instrucción técnica (6.6). En el panel, "Lo que sigue" aparecía antes que las opciones, aunque el siguiente paso viene después de compararlas (7.6). En el Historial, el menú "Más" de cada suposición se abría hacia la izquierda y se salía de la ventana, tapando el contenido que el usuario estaba viendo (2.11).

**Cambio.** El aviso dice "Cuando quieras, pulsa Generar. Si algo no me lo contaste, te diré qué supuse y lo podrás cambiar." "Lo que sigue" queda al final del panel, después de las opciones. El menú "Más" de las notas se abre hacia la derecha y queda dentro de la ventana.

### Regla 1.2 (lo que tuve en cuenta)

**Regla.** Comprender los objetivos del usuario y asegurar que la información necesaria esté disponible y se relacione con ellos.

**Pantalla.** Respuesta "Tres opciones para escoger".

**Problema.** La respuesta tenía una lista "Qué hacer" con pasos sobre cómo usar la pantalla ("Compara a la derecha…", "Escoge la que mejor encaje…"), que repetían los pasos del panel derecho y no enseñaban nada de plantas. El criterio que usó la IA estaba escondido en un desplegable, "Cómo escogí estas tres".

**Cambio.** En la respuesta de opciones ya no está "Qué hacer". En su lugar, "Lo que tuve en cuenta" muestra cada dato que dio el usuario y por qué importa al escoger (por ejemplo, "No le llega el sol. Con poca luz solo algunas plantas crecen bien. Las que piden sol se ponen pálidas y estiradas."). Así el usuario aprende el criterio, que le sirve la próxima vez, y no solo el resultado. "Qué hacer" se mantiene en "Cómo reconocer" y en los cuidados, donde sus pasos son acciones reales.

## Panel derecho como el proceso del usuario

### Regla 2.5 (opciones en el centro)

**Regla.** Presentar la información compleja con estructuras simétricas, como tablas.

**Pantalla.** Respuesta "Tres opciones para escoger".

**Problema.** En el panel derecho las tres plantas quedaban una debajo de otra. Para comparar la luz de la primera con la de la tercera había que bajar y recordar.

**Cambio.** Las opciones vuelven al centro, lado a lado, con las filas Luz, Riego, Tamaño y Mascotas a la misma altura. Comparar es parte de construir el conocimiento, así que va en el centro. Debajo siguen las plantas descartadas y el aviso de mascotas.

### Regla 7.9

**Regla.** No requerir que las personas recuerden el estado del sistema o lo que ya han hecho.

**Pantalla.** Panel derecho, "Lo que sé de ti".

**Problema.** Los datos que dio el usuario (para qué, sol y mascotas) solo se veían en la caja de escritura antes de generar. Después desaparecían, y para cambiar uno había que volver a escribir todo el pedido.

**Cambio.** El panel muestra siempre esos datos con sus respuestas posibles, y la elegida resaltada. Al tocar otra, las opciones del centro, "Lo que tuve en cuenta" y las descartadas se actualizan en la misma respuesta, sin escribir de nuevo.

### Regla 8.3

**Regla.** Utilizar ayudas de memoria externas que indiquen lo que el usuario ya hizo y permitirle marcar objetos para rastrear su progreso.

**Pantalla.** Tarjetas de las opciones y panel derecho, "Tu lista corta".

**Problema.** El análisis de tareas tiene la subtarea "Quedarse con 2 o 3 opciones finales" (1.4.4), pero la interfaz no dejaba guardar las plantas que gustaban. Si el usuario cambiaba una opción o un dato, las anteriores se perdían.

**Cambio.** Cada tarjeta tiene "Me interesa". Las plantas marcadas pasan a "Tu lista corta" en el panel, hasta tres, y se quedan ahí aunque cambien las opciones. Desde la lista se puede escoger una o quitarla. "Lo que sigue" propone comparar las dos primeras de la lista.

### Regla 7.13 (comparar dos)

**Regla.** No poner llamadas a la acción que compitan entre sí en una sola página.

**Pantalla.** Panel derecho, "Lo que sigue", en la respuesta de opciones.

**Problema.** Mientras el usuario comparaba las opciones, "Lo que sigue" le proponía "Comparar dos de ellas". Las tarjetas lado a lado ya son la comparación, así que el botón repetía lo que estaba haciendo y competía con "Escoger esta" y "Me interesa".

**Cambio.** En la respuesta de opciones ya no aparece "Lo que sigue". Vuelve a aparecer después de escoger una planta, para recordar el nombre de la etiqueta.

### Arreglo: corregir una suposición en el panel

**Pantalla.** Panel derecho, "Asumí … que no me dijiste", al pulsar "Corregir".

**Problema.** El campo y los botones "Guardar" y "Cancelar" iban en una sola fila, y en el ancho del panel "Cancelar" se salía del recuadro.

**Cambio.** El campo ocupa toda la fila y los botones van debajo, dentro del recuadro.

### Regla 3.7 (plantas descartadas)

**Regla.** No incluir ruido repetitivo e innecesario.

**Pantalla.** Respuesta "Tres opciones para escoger".

**Problema.** Debajo de las opciones estaba el desplegable "Descarté N plantas que quizá conocías", que repetía lo que ya decía "Lo que tuve en cuenta" (por ejemplo, que se descartaron las plantas que dañan a las mascotas). Al cocinar o regalar, las descartadas aportaban poco.

**Cambio.** Se quitó el desplegable. Cuando importa, las plantas descartadas se nombran dentro del criterio que las descartó, en "Lo que tuve en cuenta". Por ejemplo: "Hay gatos o perros. Descarté las plantas que les hacen daño si muerden sus hojas, como el potos, la ZZ y la sansevieria." Así el usuario sigue reconociendo las plantas comunes que no le convienen. Al cocinar o regalar no se nombran.

## Tarea "Identificar una planta" según el análisis de tareas

### Reglas 1.1, 1.2, 2.5, 6.6, 7.6 y 7.9

**Pantalla.** Entrada, preguntas de la caja de escritura, opciones, respuesta "Es una …" y panel derecho.

**Problema.**
- La interfaz escribía por el usuario al entrar ("Sus hojas son grandes, verdes y con agujeros."), a diferencia de "Escoger" (1.1).
- No preguntaba por la etiqueta, que es el atajo del Plan 3.2 (1.2).
- Las preguntas no seguían el paso 3.1 y usaban palabras técnicas como "porte", "familia botánica" o "suculencia marcada" (6.6, 7.6).
- Además preguntaba por la luz, que no sirve para identificar.
- Las opciones comparaban datos de cuidado (luz, riego, tamaño y mascotas) en lugar de lo que el usuario ve en su planta (2.5).
- No decía qué tan probable era cada opción.
- "Es esta" saltaba directo a los cuidados, sin decidir ni anotar el nombre (3.4).

**Cambio.**
- Al entrar, la caja queda vacía y la IA pregunta primero "¿Tiene una etiqueta con su nombre?".
- Si tiene, el usuario escribe lo que dice y la IA responde "Es un …", o avisa que no reconoce el nombre y le ofrece describir sus hojas.
- Si no tiene, pregunta cómo son sus hojas, cómo crece y si tiene flores, con palabras de todos los días.
- Cada opción muestra en qué coincide con lo que contó (con un visto) y en qué no (con un aviso), marca "La más probable" y compara Hojas, Borde, Tallo y Forma, con las mismas filas en las tres.
- "Es esta" abre "Es una …", con su nombre común, el nombre que dice la etiqueta, cómo confirmarlo, "Con qué se confunde", sus rasgos y el bloque "Ahora que sabes cuál es", desde donde el usuario decide cuándo ver sus cuidados.
- En el panel, los pasos son los del análisis (revisar la etiqueta, contar cómo es, comparar con tu planta y decidir el nombre).
- "Lo que sé de ti" permite cambiar las hojas, cómo crece y las flores, y las opciones se actualizan (7.9).
- Al identificar son hasta cuatro preguntas, porque la primera es la de la etiqueta.

## Tarea "Conocer sus cuidados" según el análisis de tareas

### Reglas 1.1, 1.2, 4.3, 7.6 y 7.9

**Pantalla.** Entrada, preguntas de la caja de escritura, respuesta de cuidados y panel derecho.

**Problema.**
- La interfaz escribía por el usuario al entrar ("Tengo un potos. ¿Cuánta luz y cuánto riego necesita?") (1.1).
- Sus preguntas eran de diagnóstico (luz, riego, agujeros de la maceta, abono reciente) y no seguían el Plan 4 (7.6).
- Faltaban cuidados de la subtarea 4.3: cómo saber cuándo regar, el abono y los cambios según la estación (1.2).
- La comparación con lo que el usuario ya hacía (4.5) era solo una sugerencia.
- No había forma de contrastar un consejo recibido de otra persona (4.2), ni de guardar un resumen (4.6).

**Cambio.**
- Al entrar, la caja queda vacía y la IA pregunta "¿Qué planta es?", con las plantas que conoce. "No sé cuál es" lleva a "Identificar una planta" (Plan 0).
- Después pregunta "¿Ya la estás cuidando?" y, si dice que sí, "¿Cada cuánto la riegas ahora?".
- La respuesta suma los datos "Cuándo regar" (por ejemplo, "Mete un dedo en la tierra: si los primeros 2 cm están secos, riega") y "Abono", y la sección "En invierno y en verano".
- Si ya la cuida, "Lo que haces y lo que necesita" compara su riego con el que necesita la planta, con un visto si está bien o un aviso si debe cambiar (4.3), y ese cambio pasa a ser el primer paso de "Qué hacer".
- En el menú "Preguntar" de cada dato está "Me dijeron otra cosa". El usuario escribe el consejo y la IA le dice si sirve para esta planta y por qué.
- En el panel, los pasos son los del Plan 4 (comparar con lo que haces solo aparece si ya la cuida). "Lo que sé de ti" permite cambiar si ya la cuida y cada cuánto la riega (7.9), y "Lo que sigue" ofrece "Copiar el resumen" con los datos, la estación y los cambios.

### Arreglos: menú «Preguntar» de los datos y nombre de la conversación (reglas 2.11 y 6.6)

**Pantalla.** Datos de cuidado y barra superior.

**Problema.** El menú "Preguntar" de cada dato flotaba hacia abajo. En la última fila de datos lo cortaba el borde de la hoja y, como era tan angosto como el dato, sus opciones se partían en varias líneas (2.11). Además, la conversación nueva tomaba el nombre científico de la planta, como "Nephrolepis" (6.6).

**Cambio.** El menú ya no flota: se abre dentro del dato, que pasa a ocupar toda la fila, con sus opciones en una línea. Así nunca lo corta un borde ni tapa otros datos. La conversación se llama con el nombre común de la planta, como "Helecho".

### Regla 1.1 y arreglos (secciones, «Qué cambió desde…» e Historial)

**Pantalla.** Final de la respuesta y Historial.

**Problema.** Las secciones desplegables ("En invierno y en verano", "Qué vigilar") eran las únicas rectangulares, mientras el resto de la interfaz usa bordes redondeados (1.1). La sección "Qué cambió desde «…»" comparaba la respuesta con la anterior (especie, cantidad de pasos) y ofrecía abrir la original. En el recorrido de las tareas no aportaba nada, y para volver ya están las migas de pan. El Historial abría en la pestaña "Este jardín", aunque casi siempre se quiere ver lo de la respuesta actual.

**Cambio.** Las secciones desplegables tienen borde y esquinas redondeadas, como los datos de cuidado. Se quitó "Qué cambió desde «…»". El Historial abre en "Esta respuesta", tanto con el botón como con la tecla L.

### Regla 7.8 (camino completo en las migas de pan)

**Regla.** Proveer migas de pan como recordatorio en jerarquías de más de dos niveles.

**Pantalla.** Barra superior.

**Problema.** Las migas de pan solo mostraban el camino hasta la respuesta abierta. Si el usuario volvía a una respuesta anterior (por ejemplo, de "Cuidados de la cinta" a "Tres opciones para escoger"), las que venían después desaparecían y perdía el acceso a donde estaba. Además, el primer nombre cambiaba según la respuesta abierta, y las conversaciones de "Escoger" se llamaban "Nueva planta".

**Cambio.** Al volver atrás, las respuestas que venían después siguen en el camino y se puede regresar con un clic, como el botón "Adelante" de un navegador. La respuesta abierta va en negrita. El camino solo cambia si se abre una respuesta que no está en él. El primer nombre es siempre el de la conversación donde empezó el camino, y las conversaciones nuevas se llaman como su tarea ("Escoger una planta", "Identificar una planta") cuando no tienen una planta conocida.

### Regla 7.9 (lo que ya sabes de esta planta)

**Regla.** No requerir que las personas recuerden el estado del sistema o lo que ya han hecho.

**Pantalla.** Respuesta, debajo de "Preguntaste".

**Problema.** La información no pasaba de una respuesta a otra. En "Cuidados de la cinta" ya no se veía por qué se escogió ni el nombre que debe decir la etiqueta, que estaban en "Cómo reconocer Cinta". Para recordarlo había que volver atrás, que es justo la debilidad de los chats que señaló la profesora.

**Cambio.** Si la respuesta viene de otras sobre la misma planta, muestra una línea "Lo que ya sabes de esta planta" con lo importante de ellas. Por ejemplo, "La escogiste porque: vive con poca luz, como tu lugar" y "Etiqueta: Chlorophytum comosum", o "La identificaste: Monstera". Cada dato abre la respuesta de donde viene. Es una versión simple, mientras se define la idea de "Guardar planta".

### Reglas 1.1, 1.2 y 7.6 (mensaje que se arma con las respuestas y pregunta del espacio)

**Pantalla.** Preguntas de la caja de escritura en "Escoger" e "Identificar", opciones y panel derecho.

**Problema.** En "Conocer sus cuidados", cada respuesta se agregaba como frase al mensaje, pero en "Escoger" e "Identificar" solo se escribía la primera, y el resto quedaba únicamente en las etiquetas de "Entiendo" (1.1). Además, al escoger nunca se preguntaba por el espacio: la IA suponía siempre "una maceta de hasta 20 cm", aunque el análisis de tareas tiene la subtarea 1.2.1, medir el espacio disponible (1.2, 7.6). Al probar apareció también un error: con la frase "Al lugar no le llega el sol", la IA leía la palabra "sol" y suponía lo contrario.

**Cambio.**
- En las tres tareas, cada respuesta se agrega como frase al mensaje. Por ejemplo: "Quiero una planta para decorar mi casa. Al lugar no le llega el sol. Tengo gatos o perros. Tengo poco espacio, como una mesa o un estante."
- Al escoger para la casa, la IA pregunta "¿Cuánto espacio hay donde irá?" (poco, mediano o mucho). Las plantas que no caben se cambian por otras igual de seguras y de luz parecida, cada tarjeta dice si cabe en tu espacio, y "Lo que tuve en cuenta" explica el criterio. El espacio también se puede cambiar en "Lo que sé de ti". Ya no se supone el tamaño de la maceta.
- Lo que el usuario responde siempre manda sobre las palabras sueltas del mensaje, y la IA ya no muestra como suposición la luz cuando el usuario la dijo.

### Reglas 1.2 y 8.4 (¿Ninguna es tu planta?)

**Regla.** Relacionar la información con los objetivos del usuario (1.2). Dar un rastro claro hacia la meta (8.4).

**Pantalla.** Respuesta "¿Qué planta es?", debajo de las opciones.

**Problema.** Al identificar se mostraban solo tres opciones. Si ninguna era la planta del usuario, no tenía salida y podía sentirse limitado, aunque el Plan 3 del análisis de tareas dice que, si ningún nombre convence, se vuelve a observar la planta o se consulta otra fuente.

**Cambio.** Debajo de las opciones está el bloque "¿Ninguna es tu planta?", con tres salidas:
- **Ver otras posibles:** muestra las tres que siguen, sin repetir las que ya vio. Cuando se acaban, lo dice y pasa directo a pedir ayuda. "Volver a ver las primeras opciones" deshace esto.
- **Afinar con otra pregunta:** la IA hace la pregunta que mejor separa las plantas que quedan (por ejemplo, "¿Sus hojas brillan mucho, como si tuvieran cera?" o "¿Los cortes llegan hasta el borde de la hoja?"). La respuesta se suma a las razones de cada opción y puede cambiar cuál es la más probable (3.1).
- **Pedir ayuda a alguien:** la IA arma una descripción corta con lo que contó el usuario, lista para copiar y mandar con una foto a un vivero o a un grupo de plantas (3.3.6). Dice con honestidad que puede ser una planta que todavía no conoce.

Además, cuando la mejor opción coincide en poco, la respuesta lo dice desde la primera frase: "Ninguna coincide del todo con lo que me contaste."

### Reglas 8.8 y 7.13 (se quitan «Más corta» y «Más simple»)

**Regla.** No obligar al usuario a pensar en la herramienta en lugar de su tarea (8.8). No poner llamadas a la acción que compitan entre sí (7.13).

**Pantalla.** Encabezado de la respuesta.

**Problema.** "Más corta" y "Más simple" ajustaban toda la respuesta, pero las respuestas de las tres tareas ya son cortas y están escritas sin términos de botánica. Casi siempre, al pulsarlos solo aparecía el aviso de que no había nada que cambiar. Eran botones que no servían y competían con los ajustes que sí sirven.

**Cambio.** Se quitaron los dos botones. Los ajustes sobre partes concretas de la respuesta siguen igual: "Preguntar" en cada dato, "Cambiar" en cada planta candidata, "Lo que sé de ti" y "¿Ninguna es tu planta?". Las palabras marcadas con "?" en las respuestas de ejemplo conservan su opción "Cambiar por lenguaje llano".

### Arreglos en "Conocer sus cuidados" (reglas 1.2 y 7.9)

**Pantalla.** Respuesta de cuidados y panel derecho.

**Problema.** Solo 10 plantas tenían ficha de cuidados completa. Al escoger otra (por ejemplo, la peperomia) y pasar a sus cuidados, la IA decía "Como no sé qué planta es…", aunque sí la conocía (1.2). Además, si el usuario respondía "No, recién llega", el panel no ofrecía "Copiar el resumen" y la sugerencia de entender el porqué había dejado de aparecer.

**Cambio.** Las plantas sin ficha completa tienen ahora una ficha armada con lo que la interfaz sabe de ellas (luz, riego, tamaño y si es segura para mascotas), con su nombre en el título, por ejemplo "Cuidados de la peperomia". En el panel, "¿Ya la venías cuidando?" solo aparece si el usuario no respondió, y una vez que respondió, "Copiar el resumen" está disponible junto a la sugerencia del paso actual (7.9).
