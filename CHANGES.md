# Solicitudes de cambio

Anota aquí tus solicitudes de cambio, una por número. Cuando quieras que se
apliquen, dime algo como "lee el listado y aplica del 1 al 4". Cuando esté
hecho, marcaré cada solicitud aplicada como `[x]` y moveré su bloque a la
sección de Historial (no la borro por completo, para dejar rastro de lo que
se hizo).

## Pendientes

### 17. Sistema de widgets (Pomodoro, calendario y más) que viven en Comunidad y se agregan a tu Perfil
La idea del Pomodoro (abajo) crece a un sistema de **widgets**:
herramientas para chambear mejor que primero se ven en la pantalla
nueva de **Comunidad** (ver la propuesta visual que ya armamos), y cada
quien elige cuáles quiere tener a la mano en su propio Perfil.

a. **Primeros dos widgets**: un **Pomodoro timer** (ciclos de
   trabajo/descanso) y un **calendario** para visualizar tus pendientes
   por día (qué se entrega cuándo, de un vistazo).

b. **En Comunidad**: la sección de widgets los muestra como tarjetas.
   Cada tarjeta tiene un botón **"+"**, y al pasar el mouse por encima
   se lee el mensaje **"Agregar widget a mi perfil"**. Al darle clic, ese
   widget se agrega a tu Perfil (sin quitarlo de Comunidad — ahí se
   queda disponible para que lo agreguen otros también).

c. **En Perfil**: la tarjeta de "Mi actividad" (abajo del todo, donde
   hoy está) se reorganiza en una sección de **Widgets** — cada widget
   que agregaste es su propia tarjeta, y hay una **flecha hacia la
   derecha** para ir scrolleando entre los widgets que tienes agregados
   (como un carrusel horizontal, uno a la vez o varios según el ancho
   de pantalla).

Falta definir (cuando se programe):
- Pomodoro: duración de los ciclos, si suena alguna alerta al terminar
  cada uno, si se puede personalizar.
- Calendario: ¿muestra todos tus pendientes o se puede filtrar por
  cuenta? ¿Qué pasa al día de clic — abre el desglose del pendiente o
  solo lo lista?
- ¿Cómo se quita un widget que ya agregaste a tu Perfil (botón "-" en
  la propia tarjeta, o se desactiva desde Comunidad)?
- ¿Qué pasa si le das "+" a un widget que ya tienes agregado — no hace
  nada, o muestra algún aviso de "ya lo tienes"?
- "Mi actividad" dentro de este carrusel, ¿es un widget más (el
  primero, fijo) o se queda aparte, arriba de la sección de Widgets?

### 20. Cronograma diario: línea de tiempo con tus pendientes como bloques que arrastras
Un apartado nuevo (tipo "mi día") donde eliges de tus pendientes ya
asignados cuáles vas a trabajar hoy, le pones a cada uno cuánto tiempo
calculas que te va a tomar, y se te muestra como una línea de tiempo
con las horas del día — cada pendiente es un rectángulo que ocupa ese
bloque de horas, y lo puedes arrastrar para moverlo de lugar (algo
visual tipo Trello, pero para organizar tu tiempo, no un cálculo
automático de la app).

Aún sin definir bien — lo dejo como opción, cuando lo tenga más claro
lo detallo. Preguntas abiertas antes de construirlo:
- El "cuánto tiempo le tomará" a cada pendiente, ¿se guarda como dato
  nuevo del pendiente (visible para todos) o es privado, solo de mi
  cronograma del día?
- Si los bloques que acomodas no alcanzan a caber antes del deadline
  de un pendiente, ¿hace falta alguna alerta, o es solo una
  herramienta visual sin validaciones?
- ¿Se pueden meter ahí también los pendientes que yo solicité (para
  ver cuándo los va a hacer la otra persona), o solo los que a mí me
  asignaron?
- ¿Es solo para hoy (se reinicia cada día) o también se puede armar el
  de días futuros, tipo semana?
- Idea nueva a evaluar: un botón de **"Compartir"** en el Cronograma
  que genere una vista temporal (de solo lectura, tipo liga que
  expira) de lo que alguien acomodó ese día — pensado para que la
  jefatura vea en qué está enfocado cada quien sin tener que
  preguntarlo, y como evidencia de carga de trabajo real al tabulador
  del #37. Falta definir si expira sola (¿cuánto dura?), si solo se
  comparte el día de hoy o un rango, y si quien la ve puede abrir el
  desglose de cada pendiente o nada más ve los bloques y horarios.

### 21. Vista de calendario para deadlines
_Movida desde PROPUESTAS.md #3._

Un calendario mensual con todos los pendientes que tengan `deadline`
puesto, para ver de un vistazo qué semana está más saturada — pintando
los días según qué tan cerca está la fecha (se puede reusar la lógica
que ya existe en `dueLegend()`).

### 37. Tabulador: medir en automático cuánto tarda cada quien en avanzar y entregar un pendiente
Para poder defender tiempos de entrega razonables con datos reales —
no "a ojo" — en vez de ceder a que todo salga ya mismo: medir cuánto
tiempo pasa entre que un pendiente arranca y cuando se entrega.

Posible enfoque: guardar un timestamp cada vez que un pendiente (o
subtarea) cambia de estado, y calcular con eso el tiempo "activo" que
tomó (sin contar el tiempo en "Detenido") desde que arrancó hasta que
se entregó. Se podría ver como un reporte en Perfil o en Equipo — por
persona, promedio de entrega, y por categoría de pendiente.

Falta definir (cuando se programe):
- ¿Se cuenta desde que se CREA el pendiente o desde que pasa a "En
  progreso" (si son momentos distintos)?
- ¿El tiempo en "Detenido" cuenta o se resta de la medición?
- ¿Es visible solo para ti (tu propio ritmo) o también por persona
  para la jefatura?
- ¿Se guarda un registro de cada cambio de estado (tabla nueva tipo
  `status_log`), o basta con un par de timestamps
  (`started_at`/`delivered_at`) en el propio pendiente? Lo primero es
  más completo pero agrega un registro (escritura) en cada cambio de
  estado — vale la pena confirmar que no se sienta pesado antes de
  construirlo.

### 38. Comunidad: ¿limitar quién puede acceder a la sección?
Salió la duda de si el acceso a Comunidad debía estar limitado (por
cuenta o por rol) en vez de abierto a todos — no encontramos registro
de que ya se hubiera decidido algo al respecto, así que queda abierto
para decidirlo.

Falta definir (cuando se programe):
- ¿Se limita por cuenta (solo ciertas cuentas la ven), por rol
  (ej. solo jefatura o solo creativos), o se deja abierta a todos
  como está ahora?
- Si se limita, ¿el resto del equipo deja de ver el nav de Comunidad
  por completo, o lo ve pero sin poder entrar?
- ¿Aplica también a los widgets que se agregan al Perfil desde
  Comunidad (#17), o esos siguen siendo visibles aunque Comunidad se
  limite?

## Historial (aplicadas)

### [x] 36. "Descargar Pendientes" (#27): resaltar más el deadline y el estado en cada tarjeta
_Aplicada 2026-12-16._

En el PDF de "Descargar Pendientes" (`downloadTasksPdf` en
`lib/logPdf.js`), cada tarjeta metía categoría, urgencia, estado,
deadline y cuenta en una sola línea gris chiquita (`meta`), sin
distinguir nada. Ahora el **deadline** y el **estado** tienen más peso
visual que el resto (categoría/urgencia/cuenta se quedan en su línea
discreta de siempre):

- El deadline se muestra como **"Deadline: "** + la fecha, en negritas
  y coloreado según qué tan cerca está (rojo si ya venció, ámbar si es
  en los próximos 2 días, normal si falta más tiempo — un pendiente ya
  finalizado no resalta).
- El estado se muestra aparte, como una etiqueta/chip coloreada a la
  derecha de la tarjeta (no texto plano dentro de la línea gris).

De paso, el botón "Descargar mi lista de entregados" en Perfil (Mi
actividad) ya solo mandaba los últimos 7 días al PDF — ahora manda el
historial completo, igual que ya pasaba con "finalizados".

### [x] 26. El título de arriba muestra la cuenta seleccionada + "Dashboard" en el menú + ícono al crear Pendiente
_Aplicada 2026-11-07._

a. En vez de decir siempre "Pendientes", el `<h1>` de arriba ahora
   muestra la cuenta que tengas filtrada (la flechita junto al
   título). Por default dice **"Todas las cuentas"**; al elegir una,
   por ejemplo Sevenly, cambia a **"Sevenly"** — reemplaza el texto
   por completo, no se le pega al final.
b. En el menú (barra lateral de escritorio y barra de abajo en móvil),
   ese primer ítem ya no dice "Pendientes" — dice **"Dashboard"**.
c. En el selector de "Nuevo" (Pendiente/Evento), la opción "Pendiente"
   ahora trae un ícono (tipo tabla de actividades con lápiz), igual
   que ya tiene la opción "Evento".

### [x] 35. Eventos (Junta, Sesión de Fotos, Cobertura...)
_Aplicada 2026-11-06._

Un tipo de pendiente aparte, con su propio ciclo de vida, para juntas,
sesiones de fotos, cobertura, etc. El botón "Nuevo pendiente" ahora
dice solo **"Nuevo"** y al darle clic deja elegir entre "Pendiente" o
**"Evento"**.

a. **Al crear**: cuenta(s), título, categoría (predeterminadas "Junta",
   "Sesión de Fotos", "Cobertura", + "Otra" para escribir una), Equipo
   de trabajo (sin solicita/asignar — solo gente de la cuenta elegida)
   y descripción (con saltos de línea y links clicables, igual que en
   pendientes). No tiene urgencia ni subtareas.
b. **Fecha y Hora** en vez de deadline — día + hora de inicio y fin.
   No se puede tocar directo: igual que mover un deadline, pide dejar
   un comentario con el motivo antes de aplicarse, y se les avisa a
   todos los del equipo. "Posponer" en la tarjeta es un atajo directo
   a este mismo mecanismo.
c. **Estado automático**: No iniciada → En progreso (al llegar la
   fecha) → Finalizada. Nadie lo puede cambiar a mano; en el desglose
   dice "Se mueve automáticamente acercándose la fecha". El
   color/urgencia de la tarjeta también sube solo entre más cerca esté.
d. Pasando la hora, en la tarjeta se habilitan los botones
   **"Finalizar"** y **"Posponer"**.
e. **"Confirmar de enterado"** (en el desglose): le avisa a los demás
   del equipo "(Nombre) ha confirmado su asistencia a (Evento)".
f. **Resumen**: mientras está en progreso, "Escribir resumen" deja
   guardar un borrador, descargarlo o ambos. Al finalizar (desde la
   tarjeta o el desglose) se pregunta si quieres escribir un resumen —
   "Omitir" o "Descargar y finalizar" (el PDF usa el mismo estilo
   "Papel suave" del resto de los PDFs de la app). Si alguien más lo
   finaliza, le llega una notificación a los demás para poder escribir
   su propio resumen después (retoma el borrador si ya había uno).
g. **Notificaciones**: al crearlo ("Te invitaron a..."), recordatorios
   automáticos 4 días antes, 1 día antes y el mismo día, y un aviso
   único si se pasa la hora sin finalizarse ("¿Se concretó...?").
h. **Se autoelimina**: una hora después de finalizarse, o si se pasa
   1+ día de su fecha sin finalizarse — vía el cron nuevo
   `app/api/events-lifecycle`. Como ese cron corre una vez al día (como
   el resto de los crons de la app), el borrado "a la hora" puede
   tardar hasta la siguiente pasada del cron, no es instantáneo.
i. Vive en una tabla aparte (`events`, no `tasks`) — no cuenta como
   pendiente vencido, strike, finalizado ni entregado en ningún lado.
j. Aparece solo en la pestaña "Asignados", a todo el equipo de
   trabajo, en su propia sección arriba de la lista de pendientes.

**Pendiente para después** (no en esta primera versión): que un
evento se pueda repetir (como los pendientes de frecuencia) — por
ahora solo existen eventos puntuales, sin repetición automática.

_Ajustado 2026-11-07:_ los filtros de Estado/Urgencia/Categoría/
Deadline del dashboard ahora también **reordenan** la sección de
Eventos según cuál esté activo (los que mejor calzan quedan arriba) —
pero nunca los ocultan ni los agrupan en secciones, todos se quedan
visibles, nomás en otro orden. Además, la sección de Eventos ya tiene
una flechita para colapsarla/expandirla.

_Ajustado 2026-11-07 (2):_ se corrigió que el estado dijera "No
iniciada"/"Finalizada" — "el evento" es masculino, así que ahora dice
"No iniciado"/"Finalizado", igual que ya estaba en los filtros de
Estado. Además, "Escribir resumen" (en el desglose) ya solo aparece
mientras el evento está en progreso (dentro de su horario) — pasando
la hora desaparece, porque "Finalizar" abre esa misma ventana, y ahí
mismo también aparece "Posponer" junto a "Finalizar".

_Ajustado 2026-11-07 (3):_ la notificación "Se finalizó... ¿Quieres
escribir un resumen del evento?" ahora sí lleva directo a la ventanita
de resumen al darle clic (antes solo abría el desglose, y como el
evento ya estaba finalizado no había por dónde llegar ahí). Si ya
tenías un borrador guardado, aparece precargado.

### [x] 34. El admin no aparece "en línea"
_Aplicada 2026-11-06._

El admin ya no se anuncia en la presencia en línea: nadie ve el aviso
"Admin está en línea" cuando entra. Él sigue viendo quién está conectado.

### [x] 33. Varias cuentas por pendiente + Human Retail / Human Security
_Aplicada 2026-11-06._

a. **Varias cuentas al crear un pendiente.** En la ventanita de
   "Elige la cuenta (o cuentas)..." ahora se pueden marcar varias. Las
   personas de Solicita / Asignar a / Equipo de trabajo salen de la
   unión de esas cuentas. El filtro de cuentas de Pendientes muestra el
   pendiente si tiene esa cuenta entre las suyas, y el PDF de descarga
   lo filtra y lo etiqueta igual (ej. "Human Retail + Human Security").
   Los pendientes de repetición copian todas sus cuentas. Nueva columna
   `tasks.account_ids` / `recurring_templates.account_ids`
   (`supabase-migration-multi-cuentas.sql`); `account_id` se conserva
   con la primera cuenta.
b. **Cuentas.** La cuenta "Human" se renombró a **Human Retail** (así
   conserva a sus personas y su pendiente) y se creó **Human Security**.
c. **Datos.** Machis quedó con Ragasa, WorkHub, Human Retail y Human
   Security. "ENERO RETAIL/SECURITY" quedó con Human Retail + Human
   Security.

### [x] 32. Al crear un pendiente, el equipo sale según la cuenta elegida
_Aplicada 2026-11-06._

Después de elegir la cuenta al inicio del formulario, "Solicita",
"Asignar a" (Individual) y "Equipo de trabajo" (Colaborativo) solo muestran a las
personas que pertenecen a esa cuenta, más tú mismo. Si no hay cuentas
configuradas, se sigue mostrando a todo el equipo. Aparte, se corrigió
el pendiente "Materiales reto aniversario seven": tenía asignado al
perfil equivocado (otra Nicol/Nicolle) y ahora está Nicolle, tanto en el
equipo como en su subtarea "copys".

### [x] 31. Deadline general obligatorio en pendientes colaborativos
_Aplicada 2026-11-06._

Al crear un pendiente colaborativo ya no se puede dejar vacío el
deadline general (el campo lleva `*` y el botón "Crear pendiente" queda
deshabilitado con el aviso). Tampoco se puede borrar desde el detalle
del pendiente (solo cambiarlo a otra fecha). Convertir un individual a
colaborativo ya lo pedía. Se corrigió además el pendiente "Correcciones
W46", que no tenía deadline general: ahora tiene el de sus subtareas
(2026-11-06).

### [x] 29. En el modal de FAQ (?), poder enviar tus propias dudas + sección de admin
_Aplicada 2026-11-04._

a. Al final de la lista de preguntas del modal de FAQ (?), cualquiera
   puede escribir y enviar una duda propia que no esté en la lista —
   se guarda en una tabla nueva (`faq_submissions`).
b. El admin tiene una sección nueva en el menú (**FAQ**, visible solo
   para él) donde ve esas dudas enviadas (con quién la mandó y cuándo,
   y las puede quitar de la lista una vez revisadas) y, debajo, las
   preguntas que ya están activas en el modal de FAQ — todavía sin
   editor: para cambiarlas hay que tocar código (`lib/faq.js`).
c. Quien manda la duda no recibe ningún aviso de vuelta por ahora.

### [x] 30. Mi equipo y Biblioteca respetan tus cuentas
_Aplicada 2026-11-04._

a. **Mi equipo (Pendientes).** Ahora sigue el filtro de cuentas de
   Pendientes: con "Todas las cuentas" salen todos los que comparten
   alguna cuenta contigo; con una cuenta elegida (ej. Ragasa) solo los
   de esa cuenta. Quien entre nuevo y elija Ragasa le aparece a los
   gerentes que tengan Ragasa (ej. Ruth) sin configurar nada más.
b. **Biblioteca.** Solo se ven los recursos de las cuentas a las que
   perteneces, más los generales (sin cuenta), que le salen a todos.
   Lo que tú subiste siempre lo ves. El filtro "Cuentas" lista solo tus
   cuentas y agrega la opción "Generales" (recursos sin cuenta).
   También aplica a la búsqueda.

### [x] 27. Click derecho en Pendientes: "Descargar Pendientes" con filtros a elegir, en PDF
_Aplicada 2026-10-27._

En la pantalla de Pendientes, al dar **clic derecho** sobre la pantalla
(fuera de una tarjeta), aparece una opción de menú contextual:
**"Descargar Pendientes"**.

Al darle clic, abre una ventana con **casillas de verificación** —
usando los filtros que ya existían en el dashboard: pestaña
(Solicitudes / Asignados), Estado, Urgencia, Categoría, Cuenta (incluye
"Sin cuenta" para pendientes de antes de #24), y si se incluyen o no
los "Programados" (casilla aparte, sin marcar por default, igual que el
resto de la app). Se pueden marcar varias casillas a la vez por grupo.

El PDF resultante usa el mismo estilo "Papel suave" que el de
"Pendientes finalizados" de Perfil (`lib/logPdf.js` —
`downloadTasksPdf`, nueva función junto a la ya existente
`downloadActivityPdf`), con una tarjeta por pendiente mostrando
categoría, urgencia, estado, deadline y cuenta.

### [x] 28. Aviso tipo "push" cuando un compañero se conecta (no en la campanita)
_Aplicada 2026-10-27._

Cuando alguien del equipo se pone en línea, a los demás les sale un
aviso — no es notificación de campanita (no se guarda, no suma al
contador): un **rectángulo que baja desde arriba de la pantalla** con
"(Nombre) está en línea", que se oculta solo a los pocos segundos.

Solo le sale a quienes comparten **al menos una cuenta** con esa
persona (`profiles.account_ids`, ver #24).

a. **Cómo se detecta "en línea"**: Supabase Realtime Presence — un
   canal compartido por toda la app (`lib/presence.js`,
   `usePresence(profile)`) al que cada página (Pendientes, Biblioteca,
   Perfil) se conecta mientras está montada. Se "sale" de línea
   automáticamente al cerrar/perder la pestaña, sin acción extra.
b. **No avisa al desconectarse** — solo al conectarse, para no duplicar
   avisos.
c. **Puntito verde en "Mi equipo"** (`components/TeamPanel.js`): junto
   al nombre de cada persona, un punto verde pequeño cuando está en
   línea — este no se filtra por cuenta (ahí ya solo se muestra a quien
   el usuario puede ver en su equipo).

### [x] 8. Apartado de FAQ (dudas de cómo usar la app)
_Aplicada 2026-10-19._

Un botón de ayuda con preguntas frecuentes sobre cómo usar la app (no
sobre clientes/trabajo — eso es Biblioteca), con 12 preguntas y
respuestas fijas por ahora (sin editor en la app todavía).

a. **Por default flota** como burbuja pequeña pegada al borde derecho
   de la pantalla — círculo negro con un signo de interrogación. Se
   puede arrastrar hacia una "x" para cerrarla.
b. **Si la cierras**, deja de flotar y en su lugar aparece fija junto
   a la campana de notificaciones (arriba, en el dashboard), con el
   mismo estilo blanco que ya tiene el botón de la campana.
c. **Cada lunes** vuelve a aparecer flotando, sin importar si la
   habías cerrado la semana pasada — se guarda en
   `profiles.faq_bubble_dismissed_at`.
d. Al darle clic (sin arrastrar), abre una ventana con las 12
   preguntas en acordeón — cada una se expande por separado.
e. La burbuja flotante vive en Pendientes, Biblioteca y Perfil; el
   ícono fijo junto a la campana solo en Pendientes, porque es el
   único lugar donde existe esa campana.

_Ajustado 2026-10-19:_ se corrigió que el encabezado "Preguntas
frecuentes" se deformaba al scrollear la lista de preguntas (el
scroll ahora queda dentro de la tarjeta, con el encabezado fijo
arriba). Además, la burbuja ahora es un poco más pequeña y, en vez de
quedar siempre pegada al mismo borde derecho, se puede soltar en
cualquiera de los 4 bordes de la pantalla (derecho, izquierdo, arriba
o abajo) y recuerda en ese dispositivo dónde la dejaste.

### [x] 19. Quitar el tipo "Personal" al crear: Individual permite elegir solicitante y asignarte a ti
_Aplicada 2026-10-17._

Se quitó "Personal" del selector de tipo al crear un pendiente (los
que ya existen se quedan igual — solo ya no se pueden crear nuevos).
En Individual:

a. "Solicita" ahora es un selector — por default eres tú, pero puedes
   elegir a cualquiera del equipo como solicitante principal (se le
   avisa igual que a un co-solicitante).
b. "Asignar a" también te incluye a ti mismo como opción.
c. Así puedes armar un Individual con solicitante = tú y asignado =
   tú, igual que hacía "Personal".

### [x] 22. Quitar "Avisar a solicitante": aviso automático al entregar
_Aplicada 2026-10-17._

Se quitó el botón "Avisar al solicitante" — en cuanto el asignado
marca un pendiente como "Entregado", se le manda automático al
solicitante la misma notificación de siempre (ver #4a): título `Te
entregaron un pendiente`; descripción `(Nombre de quien entregó) ya
entregó su pendiente, revísalo y dale finalizado. Al finalizar
pendientes podrá sumarle al registro personal de (nombre de quien
entregó)`.

### [x] 23. Cualquiera puede editar el deadline, con aviso al solicitante
_Aplicada 2026-10-17._

Se quitó la restricción de que solo el solicitante/admin podía
cambiar el deadline — cualquiera con acceso al pendiente puede
editarlo, tanto el general como el de cualquier subtarea (se agregó
edición del deadline de subtarea, que antes no existía después de
crearla). Si quien lo cambia no es un solicitante, se les avisa a
todos los solicitantes.

### [x] 24. Onboarding de "cuentas": a qué cliente perteneces + tu puesto
_Aplicada 2026-10-17._

Flujo de dos ventanas, bloqueante, antes de entrar al dashboard — le
sale a usuarios nuevos y, una sola vez, a los que ya estaban
registrados desde antes de que esto existiera.

a. **Ventana 1 — elegir cuentas.** "¿En qué cuenta estás?" / "Elige
   todas las cuentas a las que pertenezcas." Chips de selección
   múltiple con las cuentas existentes (sembradas: Sevenly, WorkHub,
   Ragasa, Mobil, 7-Eleven, Promanuez, Berel) más "Otras", que abre un
   campo de texto — al darle "Ok" esa cuenta queda disponible para
   todos de inmediato. Botón "Son todas" para continuar (pide al
   menos una elegida).
b. **Ventana 2 — puesto.** Campo de texto libre; al darle "Ok" se
   guarda todo (`profiles.account_ids`, `profiles.job_title`) y entra
   al dashboard.

Las cuentas viven en una tabla nueva (`accounts`, visible y editable
—solo agregar, no borrar ni renombrar— para cualquier usuario
logueado). Por ahora esta información solo se captura; todavía no se
usa como filtro de pendientes — queda pendiente de construir eso por
separado si hace falta.

_Ajustado 2026-10-17:_ en `/perfil` ahora hay dos filas nuevas,
"Puesto" y "Cuentas", junto a las demás — se editan igual que el resto
(con su lápiz/fila). "Cuentas" muestra las mismas opciones del
onboarding (chips + "Otras" para agregar una nueva, disponible para
todos de inmediato), así que cualquiera puede agregarse más cuentas
(o quitarse alguna) cuando quiera, no solo la primera vez que entra.

### [x] 10. Poder agregarte subtareas a ti mismo en un pendiente individual que te asignaron
_Aplicada 2026-09-15._

En un pendiente **individual**, además del/los solicitante(s), ahora
también el asignado puede darle a "+" junto a "Subtareas" y agregarse
subtareas a sí mismo — siguen asignándose siempre a él mismo (no hay
forma de repartirlas a otra persona desde ahí), el pendiente se queda
individual.

### [x] 2. Biblioteca: recursos generales vs. individuales, compartir, y subir archivos
_Aplicada 2026-09-15._

a. **"Recursos generales"** se queda igual — solo el admin los agrega,
   edita y borra (botón "Agregar recurso" en esa sección).
b. **Nueva sección "Mis recursos"**: junta los que cada quien agregó
   (`owner_id`) más los que le compartieron (`shared_with`) — nunca los
   ve nadie más.
c. **Botón "Agregar nuevo recurso"** disponible para cualquier usuario
   en la sección "Mis recursos", con título, descripción, etiquetas, y
   un selector "Link" / "Subir archivo" (uno u otro, no los dos).
d. **Investigación de almacenamiento**: el proyecto está en el plan
   Free de Supabase (1 GB de storage incluido, 0 bytes usados al
   momento de habilitarlo) — sí es viable. Se habilitó un bucket
   (`resource-files`) que solo acepta imágenes, PDF, Word o Excel, con
   20 MB máximo por archivo. Si el equipo sube muchos archivos pesados,
   vale la pena revisar el uso en Supabase → Settings → Billing → Usage
   antes de que se acerque a ese 1 GB.
e. Todo recurso nuevo entra como personal (`is_general = false`). Desde
   su desglose, el dueño tiene un botón "Compartir" que abre una lista
   del equipo para elegir con quién — aparece en "Mis recursos" de esa
   gente sin volverse general, y el dueño puede quitarle el compartido
   a alguien reabriendo "Compartir" y desmarcándolo.
f. Cada recurso de "Recursos generales" tiene, en su desglose, un botón
   "Añadir a mis recursos" que crea una copia personal (se desactiva
   solo si ya existe esa copia, para no duplicarla dos veces).
g. La Biblioteca tiene su propia lupa (arriba a la derecha) que busca
   por nombre y etiqueta, tanto en "Recursos generales" como en "Mis
   recursos".
h. La lupa del dashboard (solicitud #1) ahora también encuentra estos
   recursos — al darle clic a uno, abre la Biblioteca directo en el
   desglose de ese recurso.

_Ajustado 2026-09-15:_ arriba de los filtros de etiqueta ahora hay dos
botones — "Recursos generales" y "Mis recursos" — para ver una sección
a la vez en vez de las dos apiladas; los filtros de etiqueta se aplican
sobre la que esté activa. Y en la ventana de "Compartir", el admin ya
no aparece en la lista de gente con quien compartir.

### [x] 18. Pendientes vencidos: quitar "Muy urgente", tarjeta negra, recordatorio diario y strikes a 7 días
_Aplicada 2026-09-08 — PR #55._

a. **Se quita por completo la urgencia "Muy urgente"**: un pendiente
   vencido (Individual, Personal o Colaborativo — antes los
   Colaborativos no aplicaban) ya no cambia de urgencia. En vez de eso,
   su tarjeta en el dashboard se pone **negra**.

b. **El aviso de "se venció" llega cada día**, no solo una vez, a quien
   no ha entregado. En Colaborativo, solo le llega a quien no entregó su
   propia subtarea — si alguien del equipo sí entregó pero otro no,
   solo a ese otro le sigue llegando. La notificación dice:
   > ¿Aún no has entregado "(título del pendiente)"?
   > Revisa si este pendiente ya fue y dale en "Entregado" para que
   > alguien pueda finalizártelo.

   Al darle clic abre directo el desglose de ese pendiente.

c. **A los 7 días de vencido sin entregarse**, el pendiente se borra
   automáticamente y se le marca un strike a quien no entregó — se
   guarda en una tabla nueva (`strikes`), sin apartado en el perfil
   todavía, para poder mostrarlo ahí más adelante. Si es Colaborativo,
   a quien sí entregó su subtarea se le cuenta como si el pendiente se
   hubiera finalizado (queda en su registro de finalizados); solo a
   quien no entregó la suya se le marca el strike.

<!-- Aquí se van moviendo las solicitudes ya aplicadas, con fecha y commit. -->

### [x] 1. Buscador en lupa con filtro avanzado (dashboard)
_Aplicada 2026-08-30 — PR #25._

Quitar la barra de búsqueda fija del dashboard. En su lugar, agregar un
ícono de lupa a la derecha de los filtros existentes. Al darle clic, se
abre una ventana con un campo de búsqueda.

La búsqueda debe ser completa, y poder filtrar pendientes por:
- **Nombres**: si escribo el nombre de alguien del equipo, deben salir
  todos MIS pendientes (los que yo solicité o me asignaron) donde esa
  persona aparece — como solicitante o como asignado.
- **Estados** (No iniciado, En progreso, Detenido, Terminado y entregado)
- **Urgencias** (Baja, Media, Alta, Urgente)
- **Categorías**
- **Títulos**
- **Tipos de pendiente** (individual, personal, colaborativo)
- **Palabras de fecha**: si escribo "hoy", que salga todo lo que vence
  hoy; si escribo "mañana", todo lo que vence mañana.

### [x] 3. Pestañas en Popups del admin: Nuevos / Programados / Historial
_Aplicada 2026-08-30 — PR #25._

Dentro del apartado "Popups" del dashboard de admin, agregar 3 filtros
(pestañas):

- **Nuevos**: popups que todavía se pueden editar y aún no tienen fecha
  de programación — sobre todo los que se le piden a Claude para
  anunciar algo o alguna actualización, listos para que el admin los
  revise y programe después.
- **Programados**: popups que ya tienen fecha/hora asignada pero aún no
  han salido.
- **Historial**: popups que ya salieron (ya se mostraron a la gente).
  Estos se borran automáticamente pasando 3 días desde que salieron.

### [x] 4. Recordatorios y mecánica de "finalizar pendiente" para el solicitante
_Aplicada 2026-08-30 — PR #25._

Varias piezas relacionadas con lo que pasa después de que le dan
"Entregado" a un pendiente, para que los solicitantes no se olviden de
finalizarlo. Aplica a todos los solicitantes (no solo admin).

a. **Notificación del botón "Avisar a solicitante"** (en el desglose del
   pendiente): que la notificación diga, título: `Te entregaron un
   pendiente`; descripción: `(Nombre del que mandó el aviso) ya entregó
   su pendiente, revísalo y dale finalizado. Al finalizar pendientes
   podrá sumarle al registro personal de (nombre del que mandó el
   aviso)`.

b. **Si nadie le dio clic a "Avisar a solicitante"**, y el pendiente
   sigue sin finalizarse, que le llegue una notificación al solicitante
   — título: `¿Pudiste revisarlo?`; descripción: `Tienes un pendiente
   entregado. Si ya todo ok, finalízalo`. Esta misma notificación
   también le debe llegar a quien sí le avisaron pero que aún no ha
   finalizado. Al darle clic a cualquiera de las dos notificaciones (la
   de "Te entregaron un pendiente" o la de "¿Pudiste revisarlo?"), debe
   abrir directo ese pendiente sin finalizar.

   _Ajustado 2026-08-30:_ no es a las 10 am del día siguiente — es
   **exactamente 24 horas después de entregado** (si se entregó el
   lunes a las 4 pm, la notificación llega el martes a las 4 pm), y es
   **una sola vez por pendiente**, no se repite aunque siga sin
   finalizarse. Si a la misma persona se le juntan más de 2 pendientes
   así al mismo tiempo, se agrupan en una sola notificación: "Tienes X
   pendientes entregados sin finalizar" — al darle clic, en vez de abrir
   un pendiente puntual, abre el dashboard filtrado en "Mis solicitudes"
   + "Entregado", para ver todos de un jalón.

c. **A los 4 días hábiles de entregado** (hábiles = lunes a viernes, sin
   contar sábado ni domingo) sin finalizarse, mostrarle al solicitante un
   pop up — título: `¿Ya los pudiste revisar?`; descripción: `Tienes
   estos pendientes sin finalizar, Recuerda que finalizarlos ayuda a
   llevar el control del progreso de tu equipo de trabajo.` — seguido de
   la lista de sus pendientes entregados sin finalizar. Cada uno de la
   lista se puede abrir en un desglose con: título, descripción,
   asignado (o el equipo completo si fue colaborativo), cuándo se
   solicitó, cuándo se entregó (si tuvo subtareas — incluidos los
   colaborativos — mostrar cuándo se entregó cada subtarea), y un botón
   "Finalizar pendiente". Al finalizarlo se desbloquea el botón
   "Descargar historial" que se ve en ese mismo desglose (hoy bloqueado
   hasta finalizar). Este pop up se puede cerrar/ignorar sin hacer nada.

   _Ajustado 2026-10-20:_ el texto confundía (parecía que el equipo no
   estaba entregando). Ahora el título es `Revisa lo que te entregaron` y
   la descripción `Ya se entregaron algunos pendientes que solicitaste, tú
   como solicitante eres el único que puede finalizarlos. Recuerda
   finalizar los pendientes que te entregan para llevar el control del
   progreso de tu equipo de trabajo. Desde aquí puedes hacerlo, da clic
   en el que quieras finalizar.` (seguido de la lista).

   Este pop up se debe **programar con 2 días hábiles de anticipación**
   (o sea, en cuanto se sabe que va a hacer falta, no el mismo día que
   sale) para que aparezca en el apartado de Popups del admin (punto 3 —
   en "Programados") por si lo quiere revisar o editar antes de que
   salga. Si en esos últimos 2 días hábiles antes de la fecha programada
   el solicitante finaliza todos los pendientes que iban a aparecer en
   ese pop up, el pop up se cancela y se elimina automáticamente —
   incluso del apartado de Popups del admin.

d. **Auto-finalizado a los 7 días de entregado**: como el pop up del
   punto (c) se puede ignorar, que a los 7 días de entregado sin que el
   solicitante lo finalice, el pendiente se finalice automáticamente y
   se elimine de inmediato (no espera los 4 días del punto f — ese
   plazo es solo para cuando alguien le da al botón de finalizar a
   mano). El registro en "Mi actividad" del asignado se queda igual, vía
   `finalized_log`.

e. **Con qué fecha cuenta un pendiente finalizado** (sin etiqueta de
   "rezagado", solo la fecha): un pendiente finalizado siempre cuenta con
   la fecha en la que se entregó, no la que se finalizó.
   - En "Mi actividad": si entregué un pendiente el martes y me lo
     finalizan el viernes de esa misma semana, en "Mi actividad" cuenta
     como finalizado el martes (no el viernes) — el conteo de "hoy" no
     se mueve por eso. Si para cuando se finaliza el pendiente ya no
     cae dentro de la semana que se está mostrando (por ejemplo, lo
     finalizan hasta la siguiente semana), ya no aparece en "Mi
     actividad" en absoluto.
   - En la lista/reporte descargable de finalizados: siempre aparece con
     la fecha original de entrega, sin importar cuánto se haya tardado
     en finalizarse — ahí sí sigue apareciendo, nomás con esa fecha.

f. **Auto-eliminado a los 4 días de finalizado a mano**: cuando el
   solicitante le da al botón de "Finalizar pendiente" él mismo, ese
   pendiente se elimina automáticamente a los 4 días de haberse
   finalizado (el auto-finalizado del punto (d) no pasa por aquí — ese
   se borra de inmediato).

### [x] 5. Cambiar el engrane de "Mi actividad" por un botón "Ver perfil"
_Aplicada 2026-09-03 — PR #48._

En la ventana de "Mi actividad" (`ActivityPanel`), donde antes estaba el
ícono de engrane junto al nombre para ir al perfil, ahora hay un botón
que dice "Ver perfil". Lleva al mismo lugar de siempre (`/perfil`).

### [x] 7. Mover la leyenda "De hoy para hoy 💀" de junto al título a debajo del deadline
_Aplicada 2026-09-03 — PR #48._

Para el caso específico de que el solicitante creó el pendiente el
mismo día de la fecha límite que le puso (`request_date === deadline`),
la leyenda ("De hoy para hoy 💀") ya no aparece junto al título — ahora
sale debajo del deadline en ambos lugares: debajo del badge de fecha en
la tarjeta del dashboard, y debajo del campo de Deadline en el
desglose.

_Ajustado 2026-09-04:_ en la tarjeta del dashboard, cuando sale "De hoy
para hoy 💀" ya no sale también "¡Se entrega hoy!" junto al badge de
fecha — se evita el mensaje redundante, solo se ve "De hoy para hoy 💀".

### [x] 11. Quitar el botón "💡 Consejo" al marcar pendiente de frecuencia
_Aplicada 2026-09-03 — PR #48._

Al crear un pendiente **individual o colaborativo** y marcar la casilla
de "pendiente de frecuencia", ya no aparece el botón "💡 Consejo" en el
formulario (se quitó en ambos, junto con su ventana emergente).

### [x] 14. Restringir "Eliminar pendiente" a solo solicitante y admin
_Aplicada 2026-09-03 — PR #48._

El botón "Eliminar pendiente" del desglose ahora solo lo ve y puede
usar el solicitante del pendiente (o cualquiera de los
co-solicitantes) y el admin — el asignado ya no puede eliminarlo.

_Revertido 2026-09-05:_ vuelve a verlo y poder usarlo cualquiera con
acceso al desglose, como antes de esta solicitud.

### [x] 15. Poder editar la descripción del pendiente y de las subtareas ya creadas
_Aplicada 2026-09-03 — PR #48._

Ahora, desde el desglose, el solicitante puede editar (con un ícono de
lápiz) tanto la descripción del pendiente como la descripción de
cualquier subtarea ya creada — antes solo se podían definir al momento
de crearlos.

### [x] 6. Botón "Asignar cambios" en pendientes finalizados
_Aplicada 2026-09-04._

En el desglose de un pendiente ya finalizado, donde antes estaba el
botón de "Finalizar pendiente", el solicitante ve un botón nuevo:
"Asignar cambios".

- Al darle clic, sale una leyenda de confirmación: "Crearás un nuevo
  pendiente para solicitar estos cambios." con botones "Aceptar" y
  "Cancelar".
- Si le da "Cancelar", no pasa nada.
- Si le da "Aceptar", se abre la ventana normal de crear pendiente
  (puede ser individual, personal o colaborativo, como siempre lo
  decide quien lo crea), con el título fijo: el título del pendiente al
  que se le están pidiendo cambios (ese campo no se edita).
- Al crear ese nuevo pendiente, aparece junto a su título — tanto en la
  tarjeta del dashboard como en su desglose — la leyenda "Cambios Ronda
  1".
- Si ese nuevo pendiente también se finaliza y de nuevo se usa "Asignar
  cambios" sobre él, el siguiente pendiente que se crea sale con
  "Cambios Ronda 2" — y así, subiendo de número cada vez que se repite
  el ciclo.

### [x] 9. Convertir pendiente individual a colaborativo: abrir ventana completa en vez de solo agregar
_Aplicada 2026-09-04._

En el desglose de un pendiente **individual**, el botón "+" junto a
"Asignar a" ya no solo convierte el pendiente a colaborativo agregando
a una persona — ahora abre una ventana completa (como la de crear un
pendiente nuevo, pero solo la parte colaborativa) con los datos de este
pendiente:

- **Sin** las opciones de elegir entre individual/personal/colaborativo.
- **Título**: no se puede cambiar.
- **Descripción, categoría, deadline y urgencia**: sí se pueden editar.
- **Solicita (+)**: se sigue pudiendo agregar más gente, igual que antes.
- **Equipo de trabajo**: disponible, igual que al crear un pendiente
  colaborativo nuevo.
- **Subtareas**: también disponible, con la misma regla de siempre —
  hay que agregarle una subtarea a cada persona del equipo de trabajo.

### [x] 12. Rediseñar los filtros del dashboard
_Aplicada 2026-09-04._

Los filtros del dashboard ahora son 5: **Todos**, **Estado**,
**Urgencia**, **Categoría**, **Deadline**.

- **Todos**: muestra todos los pendientes (sin filtrar).
- **Estado**: al darle clic se abre un menú desplegable con todos los
  estados por separado (para filtrar por uno en específico), más
  "De mayor a menor" (agrupa Finalizados, Entregados, Detenidos, En
  progreso, No iniciado, en ese orden) y "De menor a mayor" (el orden
  inverso).
- **Urgencia**: igual, con todas las urgencias por separado, más
  "De mayor a menor" (Muy urgente, Urgente, Alta, Media, Baja) y
  "De menor a mayor" (el orden inverso).
- **Categoría**: menú desplegable con todas las categorías, para
  filtrar por una en específico.
- **Deadline**: menú desplegable con solo dos opciones — "De mayor a
  menor" (de la fecha más próxima a la más alejada) y "De menor a
  mayor" (el orden inverso).

En "Mis solicitudes", a un lado de "Todos", sigue estando la opción
"Programados" (como ya existía).

_Ajustado 2026-09-05:_ el filtro por default al entrar a la app ya no
es "Todos" — es "Estado: No iniciado", para que lo primero que se vea
sea lo que aún falta por arrancar.

### [x] 13. Que un solicitante pueda salirse (abandonar) un pendiente
_Aplicada 2026-09-04._

Un solicitante puede salirse de un pendiente — dejar de ser solicitante
de él — siempre y cuando ese pendiente tenga al menos otro solicitante
más (no se puede quedar sin nadie que lo solicite). Si el que se sale
es el solicitante principal, otro co-solicitante lo reemplaza
automáticamente.

_Ajustado 2026-09-05:_ el botón vive hasta abajo del desglose, junto a
"Eliminar pendiente" — se llama "Abandonar" y pide confirmación
("Dejarás de ser responsable de este pendiente.").

### [x] 16. Terminar el pop up de bienvenida ("always_welcome")
_Aplicada 2026-09-07._

Había un pop up ("¡Te damos la bienvenida!") y una columna
`always_welcome` ya en la base de datos, de un pop up pensado para
salirle a cualquier usuario sin importar la fecha (a diferencia de los
demás, que necesitan `scheduled_date`) — pero el dashboard nunca tenía
la lógica para mostrarlo. Ahora sí: el pop up con `always_welcome =
true` le sale a quien no lo haya cerrado todavía, cualquier día, igual
de dismissible que los demás (vía `popup_dismissed`, una vez por
persona).

También se ajustó la restricción `popups_date_or_welcome` (agregada
sin migración por otra sesión) para que además de "tiene fecha" o "es
de bienvenida", se sigan permitiendo los borradores creados a mano sin
fecha todavía (los de la pestaña "Nuevos" — solicitud #3), que esa
restricción rompía.

### [x] 17. Variación en el mensaje "Todo chill, aún falta"
_Aplicada 2026-11-07._

Cuando a un pendiente le faltan 4 días o más, el mensaje ya no es siempre
"Todo chill, aún falta": cada pendiente queda "marcado" con una de 10
frases (la lista vive en `lib/chill-messages.js`) y esa frase es la que se
muestra, siempre la misma para ese pendiente. La frase se escoge al crear
el pendiente (también los programados y los recurrentes) y se vuelve a
escoger cada vez que alguien le mueve el deadline — distinta a la que
tenía. Si el deadline queda a menos de 4 días, se quita la marca (ahí
salen "Faltan 3 días", "Es mañana", etc.).

Requiere correr `supabase-migration-chill-message.sql` (agrega
`tasks.chill_message` y marca los pendientes que ya existían). Mientras no
se corra, los pendientes sin marca siguen mostrando "Todo chill, aún falta".
