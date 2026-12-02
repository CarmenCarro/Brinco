/*
 * BRINCO · Opciones de dificultad
 *
 * La pantalla «Opciones» (desde el título o desde la pausa) deja ajustar:
 *   - la velocidad del juego (normal, 75 %, 50 %)  → Juego.ajustes.ritmo
 *   - el salto siempre completo                    → Juego.ajustes.saltoCompleto
 *   - mostrar u ocultar el cronómetro
 * Lo elegido se guarda en el navegador para la próxima vez.
 *
 * «Reducir movimiento» también está en esa pantalla, pero lo lleva motor.js.
 * Y «Saltar este nivel» está en la pausa (Juego.saltarNivel, en motor.js).
 */
(function () {
  const CLAVE = "brinco.opciones";
  const POR_DEFECTO = { ritmo: 1, saltoCompleto: false, cronometro: true };

  function leer() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE)) || {};
    } catch (e) {
      return {};
    }
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(opciones));
    } catch (e) {
      /* no se guarda, pero funciona igual */
    }
  }

  const opciones = Object.assign({}, POR_DEFECTO, leer());
  Juego.opciones = opciones;

  const ritmo = document.getElementById("opcion-ritmo");
  const saltoCompleto = document.getElementById("opcion-salto-completo");
  const cronometro = document.getElementById("opcion-cronometro");

  function aplicar() {
    Juego.ajustes.ritmo = opciones.ritmo;
    Juego.ajustes.saltoCompleto = opciones.saltoCompleto;
    document.getElementById("hud-cronometro").hidden = !opciones.cronometro;
    ritmo.value = String(opciones.ritmo);
    saltoCompleto.checked = opciones.saltoCompleto;
    cronometro.checked = opciones.cronometro;
  }

  ritmo.addEventListener("change", () => {
    opciones.ritmo = parseFloat(ritmo.value) || 1;
    guardar();
    aplicar();
  });
  saltoCompleto.addEventListener("change", () => {
    opciones.saltoCompleto = saltoCompleto.checked;
    guardar();
    aplicar();
  });
  cronometro.addEventListener("change", () => {
    opciones.cronometro = cronometro.checked;
    guardar();
    aplicar();
  });

  aplicar();
})();
