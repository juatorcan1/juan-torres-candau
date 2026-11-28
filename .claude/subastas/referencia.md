# Subastas: ficha de referencia del agente `experto-subastas`

**Revisada el 28/11/2026** contra el texto consolidado del BOE (API de datos abiertos), con
`.claude/subastas/boe.py`. Las cifras de este fichero están copiadas del texto vigente en esa fecha. Aun así,
**antes de dar una cifra en un caso real, se vuelve a sacar el artículo con el script**: si la fecha de
«vigente desde» es posterior a la de esta ficha, manda el BOE y hay que poner al día este fichero.

Lo marcado con ⚠️ no está comprobado en el texto oficial: se comprueba antes de usarlo.

## Normas e ids del BOE

| Norma | Id BOE | Para qué |
|---|---|---|
| Ley de Enjuiciamiento Civil (Ley 1/2000) | `BOE-A-2000-323` | Subastas judiciales (arts. 634–675), ejecución hipotecaria (681–698), ocupantes (661, 675, 704) |
| Ley Orgánica 1/2025, de eficiencia del Servicio Público de Justicia | `BOE-A-2025-76` | Cambió casi toda la subasta de la LEC el 03/04/2025. Régimen transitorio: disp. trans. 9.ª (`dt-9`) |
| Reglamento General de Recaudación (RD 939/2005), AEAT | `BOE-A-2005-14803` | Subastas de Hacienda (arts. 97–111) |
| Ley General Tributaria (Ley 58/2003) | `BOE-A-2003-23186` | Embargo y enajenación tributaria (arts. 169–173) |
| Reglamento General de Recaudación de la Seguridad Social (RD 1415/2004) | `BOE-A-2004-11836` | Subastas de la TGSS (arts. 110–126) |
| Ley Hipotecaria | `BOE-A-1946-2453` | Tercero hipotecario (art. 34), cancelaciones, venta extrajudicial (art. 129) |
| Reglamento Hipotecario | `BOE-A-1947-3843` | Cancelación de cargas posteriores (art. 175.2.ª) |
| Ley de Propiedad Horizontal | `BOE-A-1960-10906` | Deudas con la comunidad (art. noveno 1.e) |
| Ley de Haciendas Locales (RDLeg 2/2004) | `BOE-A-2004-4214` | IBI pendiente (art. 64) |
| Ley de Arrendamientos Urbanos | `BOE-A-1994-26003` | Inquilinos tras la venta (arts. 13 y 14) |
| Código Civil | `BOE-A-1889-4763` | Ventas judiciales (art. 1489), retractos (arts. 1521 y ss.) |
| Ley del IVA (Ley 37/1992) | `BOE-A-1992-28740` | Exención de segundas entregas (art. 20.Uno.22), inversión del sujeto pasivo (art. 84.Uno.2.e) |
| Ley del ITP y AJD (RDLeg 1/1993) | `BOE-A-1993-25359` | Impuesto de la compra si no hay IVA |
| Ley 1/2013, de protección de deudores hipotecarios | `BOE-A-2013-5073` | Suspensión de lanzamientos de personas vulnerables (art. 1) |
| Ley Concursal (RDLeg 1/2020) | `BOE-A-2020-4859` | Paralización de ejecuciones y ventas dentro del concurso |

Uso del script: `python3 -I .claude/subastas/boe.py BOE-A-2000-323 669 670 671`. Si un artículo no aparece:
`python3 -I .claude/subastas/boe.py <id> --indice | grep -i <texto>` y se pide por el id del bloque.

---

## 1. Subastas judiciales (LEC)

### Primero: ¿qué versión de la LEC se aplica?
La LO 1/2025 cambió desde el **03/04/2025** los arts. 644–671 (convocatoria, depósito, remate, subasta
desierta). Su **disposición transitoria 9.ª.1** dice: «Las previsiones recogidas por la presente ley serán
aplicables exclusivamente a los procedimientos incoados con posterioridad a su entrada en vigor».
⇒ **Mirar la fecha de inicio de la ejecución** (número y año del procedimiento en el edicto). Si empezó antes del
03/04/2025, puede aplicarse la redacción anterior: 5 % de depósito, subasta desierta con adjudicación al
acreedor, etc. Hay que sacarla del BOE (en el XML del artículo vienen todas las versiones) y decir cuál se aplica.
El propio edicto del Portal suele indicar el depósito exigido: **lo que diga el edicto de ese lote manda**.

### Portal y plazos
- Todo es electrónico en el **Portal de Subastas del BOE** (art. 644, último párrafo; art. 648.1.ª). Hace falta
  darse de alta con identificación y firma electrónica segura (art. 648.4.ª).
- Abre **al menos 24 horas** después del anuncio en el BOE (art. 648.2.ª).
- Pujas **secretas** durante **20 días naturales improrrogables** desde que abre. No puede terminar en sábado,
  domingo, fiesta nacional, entre el 24 de diciembre y el 6 de enero ni en agosto (art. 649.1).
- Se puede pujar más de una vez: cuenta la última. Si hay empate, gana la puja anterior (art. 648.6.ª).
- Si el deudor entra en concurso, se suspende la ejecución y la subasta queda sin efecto (art. 649.1; art. 691.5
  para las hipotecarias). Una suspensión de más de 15 días naturales cancela la subasta y se devuelven los
  depósitos (art. 649.2).

### Depósito (redacción vigente)
- **Muebles: 10 %** del valor de los bienes, mínimo 1.000 € (art. 647.1.3.º).
- **Inmuebles: 20 %** del valor de subasta del art. 666, mínimo 1.000 € (art. 669.1).
- En los dos casos, el Letrado de la Administración de Justicia **puede subirlo o bajarlo** según las
  circunstancias de la subasta.
- Se consigna por el Portal (a través de la AEAT y sus bancos colaboradores).
- El ejecutante puede pujar sin depositar (art. 647.2). Si no hubo pujas, ya no puede pedir que se le adjudique
  el bien.
- **Reserva de postura** (art. 652): quien no gana puede dejar su depósito reservado. Si el ganador no paga, el
  lote puede ir al siguiente, siempre que su puja más el depósito perdido del primero lleguen al remate fallido.
- Si alguien puja en nombre de otro, tiene que acreditar la representación en 3 días. Si no, pierde el depósito
  (art. 647.1.1.º).

### Valor de subasta de un inmueble (art. 666)
Tasación **menos todas las cargas anteriores y preferentes** que salgan en la certificación de cargas, o su
importe actualizado según el art. 657. Si las cargas igualan o superan la tasación, la ejecución sobre ese bien
se suspende (art. 666.2).

### Remate de inmuebles (art. 670, redacción vigente)
- **Puja ≥ 70 %** del valor de subasta: se aprueba el remate al día siguiente del cierre. El ganador paga el resto
  **en los 20 días** siguientes al cierre (art. 670.1).
- **Puja < 70 %**: el deudor tiene **10 días desde el cierre** para presentar a otra persona que ofrezca **≥ 60 %**,
  o menos si cubre toda la deuda. Esa persona deposita y paga en 10 días (art. 670.3).
- Si el deudor no mejora: se aprueba al mejor postor si ofrece **≥ 50 %**. También por lo que cubra toda la deuda,
  pero **nunca por menos del 40 %**, y entonces la ejecución termina. Por debajo de eso, decide el Letrado de la
  Administración de Justicia oídas las partes: mira la conducta del deudor, el sacrificio patrimonial, etc. Contra
  su decisión cabe recurso de revisión (art. 670.3).
- **Vivienda habitual del deudor**: no se aprueba por menos del **70 %**, salvo que la puja cubra todo lo que se
  debe al ejecutante, y **nunca por menos del 60 %** (art. 670.3, último párrafo).
- Aprobado el remate tras la posible mejora, el ganador paga el resto **en 20 días**. Si no paga, pierde el
  depósito (art. 670.4).
- El comprador **acepta las cargas anteriores** y se subroga en ellas (arts. 669.2 y 670.5). También acepta como
  bastante la titulación que conste en los autos, o que no la haya (art. 669.2).
- Si el comprador va a hipotecar el inmueble para pagarlo, se le da testimonio del decreto y se suspende el plazo
  de pago (art. 670.6).
- El deudor puede **liberar el bien pagando todo** (principal, intereses y costas) hasta que se aprueba el remate
  (art. 670.7).
- Durante la subasta se puede pedir al juzgado **visitar el inmueble**. Si el ocupante colabora, el deudor puede
  pedir una rebaja de la deuda de hasta el 2 % (art. 669.3).

### Remate de muebles (art. 650)
- **≥ 50 %**: se aprueba el remate y el ganador paga en 10 días.
- **< 50 %**: el deudor tiene 10 días para presentar a alguien que mejore. Si no, se aprueba al ganador si ofrece
  **≥ 30 %** o lo que cubra la deuda. Por debajo, decide el Letrado de la Administración de Justicia.

### Subasta sin postores (art. 671, redacción vigente)
**Ya no hay adjudicación al acreedor por el 50/60/70/30 %** (eso era la redacción anterior). Ahora, a petición del
deudor, se levanta el embargo. El deudor, por sí o a propuesta del ejecutante, puede designar a alguien que se
quede el bien por **≥ 50 %**, o por lo que cubra la deuda con un **mínimo del 40 %**. Por debajo, decide el Letrado
de la Administración de Justicia. Las partes pueden pedir otra subasta de común acuerdo.

### Cesión de remate (art. 647.3)
**Solo el ejecutante y los acreedores posteriores** pueden ceder el remate a un tercero. Un postor cualquiera no
puede. Se hace por escrito firmado por cedente y cesionario, en el plazo de 5 días que da el Letrado de la
Administración de Justicia. El precio de la cesión puede ser menor que el remate. ⚠️ La parte fiscal de la cesión
(si cuenta como una o dos transmisiones) depende de cada caso y del criterio de la comunidad autónoma.

### Cargas, Registro y posesión
- **Certificación de dominio y cargas** (art. 656). Si han pasado más de 6 meses desde ella, se puede pedir una
  nota simple actualizada (art. 656.2).
- **Información de cargas extinguidas o rebajadas** (art. 657): se pregunta a los acreedores anteriores cuánto
  queda de verdad.
- **Información registral actualizada** servida en el Portal hasta el final de la subasta (art. 667.2).
- **El edicto** (art. 668.2) incluye la finca, el código registral único, la referencia catastral, la
  certificación de cargas, la tasación y la situación posesoria.
- **Al adjudicar** (art. 674): se cancelan la carga que se ejecuta y **todas las posteriores**, incluso las
  inscritas después de la certificación. Las **anteriores se quedan**.
- **Posesión** (art. 675):
  - Libre: se pide y se da.
  - Ocupada: si el juzgado ya declaró antes de la subasta que los ocupantes no tienen derecho a quedarse
    (art. 661.2), el lanzamiento es inmediato.
  - Si no: el comprador tiene **1 año** desde la adquisición para pedir el lanzamiento de los ocupantes «de mero
    hecho o sin título suficiente», con vista en 10 días. Pasado ese año, hace falta un juicio aparte.
- **Ocupantes** (art. 661.1): se les notifica la ejecución y tienen 10 días para presentar sus títulos. El anuncio
  dice si el inmueble está ocupado o libre.
- **Vivienda habitual del ejecutado** (art. 704.1): se le da 1 mes para irse, prorrogable un mes más.
- **Suspensión de lanzamientos** (Ley 1/2013, art. 1): **hasta el 15/05/2028** no hay lanzamiento de la vivienda
  habitual de personas en especial vulnerabilidad tras una ejecución hipotecaria, aunque se haya adjudicado a un
  tercero. Ojo con esto al comprar una vivienda habitual que sale de una ejecución hipotecaria.
- **Deuda que queda tras la ejecución hipotecaria de vivienda habitual** (art. 579.2): el deudor queda liberado si
  paga el 65 % en 5 años o el 80 % en 10. Esto interesa al deudor, no al comprador.

### Ejecución hipotecaria (arts. 681–698)
La subasta se anuncia 20 días después del requerimiento de pago (art. 691.1). Se rige por las reglas de
inmuebles (art. 691.4). Otros puntos: vencimiento anticipado (art. 693) y oposición por cláusulas abusivas
(art. 695). ⚠️ Revisar la jurisprudencia del Tribunal de Justicia de la UE y del Tribunal Supremo si el caso trata de
cláusulas.

---

## 2. Subastas de Hacienda (AEAT): RGR, RD 939/2005

- **Formas de venta**: subasta, concurso o adjudicación directa. La subasta es la forma ordinaria, **única** y
  electrónica en el **Portal de Subastas del BOE** (art. 100.2).
- **Tipo** (art. 97.6):
  - Sin cargas: la valoración.
  - Con cargas anteriores menores que la valoración: la valoración menos el valor **actual** de esas cargas.
  - Con cargas mayores que la valoración: el importe de la deuda y costas, sin pasar del valor del bien.
  - **Las cargas anteriores se quedan** y el precio no se usa para pagarlas.
  - Si se vuelve a subastar un bien que no se vendió, el tipo baja: coeficiente **0,8** en la 2.ª subasta y
    **0,6** en la 3.ª y siguientes (art. 97.7).
- **Valoración contradictoria** del deudor en 15 días. Si la diferencia no pasa del 20 %, vale la más alta
  (art. 97.3).
- **Anuncio** (art. 101):
  - Se notifica a los interesados y pasan **al menos 15 días**.
  - Se anuncia en el BOE y abre **24 horas** después (art. 101.3).
  - El adjudicatario paga el resto **en 15 días** (art. 101.4.f).
- **Depósito** (art. 103 bis):
  - **5 %** del tipo si el lote tiene al menos un inmueble; **10 %** si son solo muebles.
  - Se puede dejar reservado para el caso de que el ganador no pague.
- **Pujas** (art. 104):
  - 20 días naturales.
  - Puja mínima: el 10 % del tipo, salvo cargas iguales o superiores al 25 % de la valoración.
  - La subasta no cierra hasta **1 hora** después de la última puja, con un máximo de 24 horas más.
- **Adjudicación** (art. 104 bis):
  - La Mesa se reúne en 15 días naturales.
  - Puja **≥ 50 %** del tipo: se adjudica.
  - Puja **< 50 %**: la Mesa decide por interés público, **sin precio mínimo**.
  - Pago del resto en **15 días** desde la notificación. Si no se paga, se pierde el depósito.
  - La certificación del acta de adjudicación es documento público de venta.
- **Cesión del remate**: solo en subastas por colaboración social con agentes inmobiliarios (arts. 100.5 y 103.3).
  Se comunica el cesionario en 15 días (art. 104 bis.3.d).
- **Escritura**: se puede pedir avisando **en 5 días** y pagando **un 5 % adicional** del remate. Se otorga en 30
  días. Las cargas posteriores se cancelan por el art. 175.2.ª del Reglamento Hipotecario (art. 111).
- **Si no se vende**: adjudicación directa (art. 107), con un mes para gestionarla. El precio mínimo es el tipo del
  concurso o el de mercado y, si no se llega, **sin precio mínimo**. Después, adjudicación a la Hacienda Pública por
  el importe de la deuda, **máximo el 75 % del tipo inicial** (LGT art. 172.2; RGR arts. 108–109).
- **El deudor puede parar la venta pagando** deuda, intereses, recargos y costas:
  - LGT art. 172.4: «en cualquier momento anterior a la adjudicación».
  - RGR arts. 101.4.d y 104.4: hasta la certificación del acta o la escritura.
- **No se vende hasta que la liquidación es firme**, salvo excepciones (LGT art. 172.3).

## 3. Subastas de la Seguridad Social (TGSS): RD 1415/2004

**No van por el Portal de Subastas del BOE.** Se anuncian en el **tablón de anuncios de la sede electrónica de la
Seguridad Social** (art. 117.1) y la puja es **presencial**, con sobre cerrado y pujas a viva voz, en la Dirección
Provincial. ⚠️ El art. 113.2 permite medios electrónicos aprobados por el Director General: comprobar en el anuncio
concreto si hay opción electrónica. Buscador de bienes: https://w6.seg-social.es/subastas/

- **Tipo** (art. 111):
  - La valoración menos las cargas anteriores preferentes, que **se quedan**.
  - Si las cargas absorben el valor: el tipo es la deuda, sin pasar del valor del bien.
  - Valoración contradictoria del deudor en 15 días, con el mismo margen del 20 % (art. 110.2).
- **Providencia de subasta** (art. 116):
  - Al menos **un mes** para presentar ofertas.
  - El bien se libera si se paga toda la deuda antes de la adjudicación.
- **Depósito**:
  - Con sobre cerrado: **25 %** del tipo, en cheque certificado o conformado a nombre de la TGSS, presentado en la
    Dirección Provincial (art. 118).
  - Quien llega el día de la subasta sin sobre: **30 %** del tipo, y se entiende que ofrece el **75 %** (art. 120.2).
- **Pujas a viva voz** (art. 120.3): desde el **75 %** del tipo, con tramos de al menos el **2 %** del tipo. Si hay
  empate, ganan las ofertas escritas.
- **Primera subasta sin pujas a viva voz** (art. 120.5):
  - Se aprueba si la puja **supera el 60 %** del tipo, o si cubre la deuda.
  - En inmuebles, **nunca por debajo del 25 %**.
  - Si la puja no llega al 75 % y no cubre la deuda, el deudor puede presentar en **3 días hábiles** a un tercero
    que llegue al 75 %.
- **Segunda subasta** (art. 120.7):
  - Se aprueba si la puja **supera el 50 %**, o si cubre la deuda (en inmuebles, nunca por debajo del 25 %).
  - Por resolución motivada del Director Provincial, también entre el 25 % y el 50 %.
  - Si queda desierta: adjudicación a la TGSS o **adjudicación directa** (art. 123 bis). En inmuebles, mínimo el
    25 % del tipo, y el adjudicatario no puede ceder.
- **Pago del resto: 5 días hábiles.** Si no se paga, se pierde el depósito y se responde de los perjuicios
  (arts. 117.2.g y 120.8–10).
- **Cesión** (art. 120.9): el adjudicatario puede ceder a un tercero, compareciendo los dos en la Dirección
  Provincial en esos 5 días y con el precio ya pagado.
- **Tanteo de la TGSS** (art. 121): puede quedarse el bien en **30 días** como máximo, devolviendo depósito y precio.
- **Adjudicación a la TGSS** (art. 124.2): por la deuda, **máximo el 80 %** del tipo.
- **Después de adjudicar** (art. 122):
  - Certificado de adjudicación, que sirve para inscribir en el Registro, y mandamiento de cancelación de las
    cargas posteriores.
  - Se puede pedir escritura (se otorga en 15 días).
  - **Todos los gastos de la transmisión, también impuestos y Registro, los paga el adjudicatario** (art. 122.5).
  - Si el adjudicatario es empresario, puede repercutir el IVA y renunciar a la exención (art. 122.3).
- **Subastas por empresas especializadas** (art. 123): sin depósito previo, pero con un mínimo de adjudicación.
- No confundir con las **ventas de patrimonio propio** de la Seguridad Social, que siguen otra norma (RD 1221/1992)
  y también se anuncian como «subastas». ⚠️ No revisado.

## 4. Lo que va con el inmueble, compre donde compre

- **Comunidad de propietarios** (LPH art. noveno 1.e): el comprador responde con el piso de lo que se deba de
  **la parte vencida del año en curso y los tres años naturales anteriores**.
- **IBI** (Ley de Haciendas Locales art. 64.1): el inmueble queda **afecto al pago de toda la cuota** pendiente,
  como responsabilidad subsidiaria según la LGT. ⚠️ Cuántos años se pueden reclamar depende de la prescripción
  (4 años, LGT art. 66) y de que el ayuntamiento haga antes la declaración de fallido.
- **Código Civil art. 1489**: «En las ventas judiciales nunca habrá lugar a la responsabilidad por daños y
  perjuicios», pero sí al resto del saneamiento.
- **Inquilinos** (LAU arts. 13 y 14). ⚠️ No revisado: depende de la fecha del contrato y de si estaba inscrito.

## 5. Impuestos de la compra

- **Lo normal en segunda mano**: ITP (RDLeg 1/1993), al tipo de cada comunidad autónoma. ⚠️ La base imponible en
  una subasta (precio de remate más cargas que se asumen) y el tipo hay que comprobarlos en la norma autonómica.
- **Si vende un empresario** (una sociedad deudora, un promotor): IVA. Las segundas entregas están exentas
  (art. 20.Uno.22) salvo renuncia. Hay **inversión del sujeto pasivo** (art. 84.Uno.2.e) en entregas de inmuebles:
  - en un proceso concursal;
  - cuando se renuncia a la exención;
  - en ejecución de la garantía sobre el inmueble.
- **Plusvalía municipal**: la paga el transmitente, que en una subasta es el deudor. ⚠️ Comprobar quién la paga en
  cada tipo de subasta y si al ayuntamiento le alcanza el inmueble.
- **Seguridad Social**: todos los gastos, impuestos incluidos, son del adjudicatario (art. 122.5 RGRSS).

## 6. Lista de comprobaciones antes de pujar por un inmueble

1. **Quién subasta y con qué norma**: juzgado (LEC, ¿antes o después del 03/04/2025?), AEAT o TGSS.
2. **El edicto entero**: tipo o valor de subasta, depósito, si es vivienda habitual del deudor, situación
   posesoria y documentos adjuntos.
3. **Nota simple actualizada** frente a la certificación de cargas:
   - qué cargas son **anteriores** (se quedan) y cuáles **posteriores** (se cancelan);
   - si hay embargos de Hacienda o de la Seguridad Social, afecciones fiscales, prohibiciones de disponer o
     condiciones resolutorias.
4. **Cuánto queda de las cargas anteriores**: art. 657 LEC o art. 97.5 RGR. No basta con lo que pone el Registro.
5. **Ocupantes**:
   - ¿hay declaración del art. 661.2?
   - ¿vivienda habitual de una persona vulnerable tras una ejecución hipotecaria? (suspensión hasta 15/05/2028)
   - ¿inquilino con contrato?
6. **Deuda con la comunidad** (año en curso y 3 anteriores) e **IBI pendiente**.
7. **Catastro**: que la finca coincida. **Urbanismo**: licencias y cargas urbanísticas.
8. **Cuentas**: puja + cargas que se quedan + comunidad + IBI + impuestos + notaría y Registro + desalojo y obras,
   frente al valor de mercado. Fijar el precio máximo antes de pujar.
9. **Plazos de pago**: 20 días en la LEC (inmuebles), 15 días en la AEAT, 5 días hábiles en la TGSS. Tener el dinero
   o la hipoteca preparados antes de pujar.
10. **Si el deudor puede mejorar o liberar el bien**, la puja puede quedarse en nada: se devuelve el depósito, pero
    se pierde el tiempo.
