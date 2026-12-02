/*
 * ACCESIBILIDAD · Anuncios para el lector de pantalla
 *
 * El juego se dibuja en un canvas, y un lector de pantalla no puede "ver" lo
 * que pasa dentro. Este archivo cuenta en voz alta lo importante: en qué nivel
 * estás, cuándo caes, cuándo activas una bandera, las monedas, la pausa y el
 * final del nivel.
 *
 * No toca el motor: solo escucha los eventos del juego (Juego.al).
 *
 * Para anunciar algo desde vuestra mecánica:
 *   Juego.anunciar("¡Has cogido la llave!");          → educado: espera su turno
 *   Juego.anunciar("¡Cuidado, lava!", true);          → urgente: interrumpe
 */
(function () {
  // --- Las dos zonas que lee el lector de pantalla ---------------------------

  // Ocultas a la vista, pero no al lector de pantalla.
  const OCULTO =
    "position:absolute;width:1px;height:1px;margin:-1px;padding:0;" +
    "overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;";

  function crearZona(urgente) {
    const zona = document.createElement("div");
    zona.setAttribute("aria-live", urgente ? "assertive" : "polite");
    zona.setAttribute("aria-atomic", "true");
    zona.setAttribute("role", urgente ? "alert" : "status");
    zona.style.cssText = OCULTO;
    document.body.appendChild(zona);
    return zona;
  }

  const zonaEducada = crearZona(false);
  const zonaUrgente = crearZona(true);

  Juego.anunciar = function (texto, urgente = false) {
    const zona = urgente ? zonaUrgente : zonaEducada;
    // Se vacía y se rellena un instante después: así el lector repite el
    // mensaje aunque sea igual que el anterior, y no lo pisa el cambio de foco.
    zona.textContent = "";
    setTimeout(() => (zona.textContent = texto), 120);
  };

  // --- Ayudas ------------------------------------------------------------------

  function plural(n, una, varias) {
    return n + " " + (n === 1 ? una : varias);
  }

  function hayBanderaActiva() {
    return Juego.cosas.some((c) => c.tipo === "C" && c.activa);
  }

  // --- Al empezar un nivel ------------------------------------------------------

  let banderasActivas = new Set();

  Juego.al("nivel", (nivel) => {
    banderasActivas = new Set();
    const numero = Juego.nivelActual + 1;
    const monedas = Juego.cosas.filter((c) => c.tipo === "o").length;
    const textoMonedas = monedas ? `Hay ${plural(monedas, "moneda", "monedas")}. ` : "";
    Juego.anunciar(
      `Nivel ${numero} de ${Juego.niveles.length}: ${nivel.nombre}. ` +
        textoMonedas +
        "Corre hacia la derecha hasta la meta."
    );
  });

  // --- Caer o tocar pinchos ----------------------------------------------------

  Juego.al("muerte", () => {
    const desde = hayBanderaActiva() ? "a la última bandera" : "al principio del nivel";
    Juego.anunciar(
      `Has caído. Vuelves ${desde}. Llevas ${plural(Juego.muertes, "caída", "caídas")}.`,
      true
    );
  });

  // --- Monedas: se agrupan para no hablar sin parar -----------------------------

  let esperaMonedas = null;
  Juego.al("moneda", () => {
    clearTimeout(esperaMonedas);
    esperaMonedas = setTimeout(() => {
      Juego.anunciar(plural(Juego.monedas, "moneda", "monedas"));
    }, 1200);
  });

  // --- Bandera de control (el motor no avisa: la vigilamos) ---------------------

  Juego.al("fotograma", () => {
    Juego.cosas.forEach((c) => {
      if (c.tipo === "C" && c.activa && !banderasActivas.has(c)) {
        banderasActivas.add(c);
        Juego.anunciar("Bandera de control activada. Si caes, vuelves aquí.");
      }
    });
  });

  // --- Meta y final del juego --------------------------------------------------

  Juego.al("meta", (nivel) => {
    clearTimeout(esperaMonedas);
    const siguiente = Juego.niveles[Juego.nivelActual + 1];
    if (siguiente) {
      Juego.anunciar(
        `¡${nivel.nombre} superado! Siguiente nivel: ${siguiente.nombre}. Pulsa Intro para seguir.`,
        true
      );
    } else {
      Juego.anunciar(
        `¡Lo has terminado todo! ${plural(Juego.niveles.length, "nivel", "niveles")}, ` +
          `${plural(Juego.monedas, "moneda", "monedas")}, ` +
          `${plural(Juego.muertes, "caída", "caídas")}, ` +
          `en ${Juego.formatoTiempo(Juego.tiempo)} minutos. Pulsa Intro para jugar otra vez.`,
        true
      );
    }
  });

  // --- Pausa (el motor no avisa: miramos el estado) -----------------------------

  let estadoAnterior = Juego.estado;
  function vigilarEstado() {
    if (Juego.estado !== estadoAnterior) {
      if (Juego.estado === "pausa") {
        Juego.anunciar("Juego en pausa. Pulsa Escape o Intro para seguir jugando.");
      } else if (estadoAnterior === "pausa" && Juego.estado === "jugando") {
        Juego.anunciar("Sigues jugando.");
      }
      estadoAnterior = Juego.estado;
    }
    requestAnimationFrame(vigilarEstado);
  }
  requestAnimationFrame(vigilarEstado);
})();
