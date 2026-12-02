/*
 * BRINCO · Cambiar los controles
 *
 * En Opciones → Controles, cada acción (izquierda, derecha, saltar,
 * reintentar, pausa) tiene un botón: lo pulsas y luego pulsas la tecla que
 * quieras. Se guarda en el navegador para la próxima vez.
 *
 * Escape siempre pausa y cancela, así que nunca te quedas sin salida.
 * Las teclas de cada acción están en Juego.controles, y para saber si se está
 * pulsando una acción: Juego.pulsada("saltar").
 */
(function () {
  const CLAVE = "brinco.controles";
  const ACCIONES = [
    ["izquierda", "Izquierda"],
    ["derecha", "Derecha"],
    ["saltar", "Saltar"],
    ["reintentar", "Reintentar"],
    ["pausa", "Pausa"],
  ];
  // Copia de los controles de fábrica, para poder restablecerlos
  const DE_FABRICA = JSON.parse(JSON.stringify(Juego.controles));

  // Nombres legibles de las teclas (el resto se aprende al pulsarlas)
  let etiquetas = {
    ArrowLeft: "←",
    ArrowRight: "→",
    ArrowUp: "↑",
    ArrowDown: "↓",
    Space: "Espacio",
    Escape: "Esc",
    ShiftLeft: "Mayúsculas izquierda",
    ShiftRight: "Mayúsculas derecha",
    ControlLeft: "Control izquierdo",
    ControlRight: "Control derecho",
    AltLeft: "Alt",
    AltRight: "Alt Gr",
    MetaLeft: "Cmd",
    MetaRight: "Cmd derecha",
    Backspace: "Borrar",
  };

  function nombre(codigo) {
    if (etiquetas[codigo]) return etiquetas[codigo];
    if (codigo.startsWith("Key")) return codigo.slice(3);
    if (codigo.startsWith("Digit")) return codigo.slice(5);
    if (codigo.startsWith("Numpad")) return codigo.slice(6) + " (teclado numérico)";
    return codigo;
  }

  function lista(codigos) {
    const nombres = codigos.map(nombre);
    if (nombres.length < 2) return nombres.join("");
    return nombres.slice(0, -1).join(", ") + " o " + nombres[nombres.length - 1];
  }

  // --- Guardar y cargar ---------------------------------------------------------

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ controles: Juego.controles, etiquetas }));
    } catch (e) {
      /* no se guarda, pero funciona igual */
    }
  }

  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    if (guardado) {
      ACCIONES.forEach(([accion]) => {
        const teclas = guardado.controles && guardado.controles[accion];
        if (Array.isArray(teclas) && teclas.length) Juego.controles[accion] = teclas;
      });
      Object.assign(etiquetas, guardado.etiquetas || {});
    }
  } catch (e) {
    /* si algo va mal, se quedan los de fábrica */
  }

  // --- Lo que se ve ------------------------------------------------------------------

  const contenedor = document.getElementById("lista-controles");
  const botones = {};

  ACCIONES.forEach(([accion, texto]) => {
    const fila = document.createElement("div");
    fila.className = "control";
    const etiqueta = document.createElement("span");
    etiqueta.textContent = texto;
    etiqueta.id = "control-" + accion;
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton-tecla";
    boton.addEventListener("click", () => empezarACambiar(accion));
    fila.append(etiqueta, boton);
    contenedor.appendChild(fila);
    botones[accion] = boton;
  });

  function pintar() {
    ACCIONES.forEach(([accion, texto]) => {
      const teclas = lista(Juego.controles[accion]);
      const boton = botones[accion];
      boton.textContent = teclas;
      boton.setAttribute("aria-label", `${texto}: ${teclas}. Pulsa para cambiarla.`);
      boton.classList.remove("esperando");
    });
    const c = Juego.controles;
    document.getElementById("ayuda-controles").textContent =
      `${lista(c.izquierda)} para ir a la izquierda · ${lista(c.derecha)} para ir a la derecha · ` +
      `${lista(c.saltar)} para saltar · ${lista(c.reintentar)} para reintentar · ` +
      `${lista(["Escape", ...c.pausa])} para pausar`;
  }

  function anunciar(texto) {
    if (Juego.anunciar) Juego.anunciar(texto);
  }

  // --- Cambiar una tecla -------------------------------------------------------------

  let esperando = null; // la acción que está esperando su tecla nueva

  function empezarACambiar(accion) {
    pintar();
    esperando = accion;
    const boton = botones[accion];
    boton.textContent = "Pulsa una tecla… (Esc cancela)";
    boton.classList.add("esperando");
    anunciar("Pulsa la tecla nueva. Escape para cancelar.");
  }

  function textoDe(accion) {
    return ACCIONES.find(([a]) => a === accion)[1];
  }

  addEventListener(
    "keydown",
    (e) => {
      if (!esperando) return;
      // Tabulador: se cancela y el foco se mueve como siempre
      if (e.code === "Tab") {
        esperando = null;
        pintar();
        return;
      }
      // Que esta tecla no la vea nadie más (ni el juego ni los botones)
      e.preventDefault();
      e.stopImmediatePropagation();
      const accion = esperando;
      if (e.code === "Escape") {
        esperando = null;
        pintar();
        anunciar("Cancelado. " + textoDe(accion) + " sigue igual.");
        return;
      }
      if (e.code === "Enter" || e.code === "NumpadEnter") {
        anunciar("Intro no se puede usar: sirve para pulsar los botones. Elige otra tecla.");
        return;
      }

      // Si otra acción ya usaba esta tecla, se la quitamos.
      // Si se quedara sin ninguna, se intercambian.
      const anteriores = Juego.controles[accion];
      let aviso = "";
      ACCIONES.forEach(([otra, texto]) => {
        if (otra === accion || !Juego.controles[otra].includes(e.code)) return;
        const quedan = Juego.controles[otra].filter((c) => c !== e.code);
        Juego.controles[otra] = quedan.length ? quedan : anteriores.filter((c) => c !== e.code);
        aviso += ` ${texto} pasa a ser ${lista(Juego.controles[otra])}.`;
      });

      if (!etiquetas[e.code] && e.key && e.key.length === 1) etiquetas[e.code] = e.key.toUpperCase();
      Juego.controles[accion] = [e.code];
      esperando = null;
      guardar();
      pintar();
      anunciar(`${textoDe(accion)}: ahora con ${nombre(e.code)}.${aviso}`);
    },
    true // se escucha antes que el resto del juego
  );

  // Si el foco se va a otro sitio mientras espera, se cancela
  contenedor.addEventListener("focusout", () => {
    if (esperando) {
      esperando = null;
      pintar();
    }
  });

  document.getElementById("boton-restablecer-controles").addEventListener("click", () => {
    esperando = null;
    Object.keys(DE_FABRICA).forEach((accion) => (Juego.controles[accion] = DE_FABRICA[accion].slice()));
    guardar();
    pintar();
    anunciar("Controles restablecidos.");
  });

  pintar();
})();
