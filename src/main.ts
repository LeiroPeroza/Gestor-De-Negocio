import "../styles/styles.css";
import { cInventario } from "./controllers/cInventario.js";
import { cProducto } from "./controllers/cProducto.js";
import { cUsuario } from "./controllers/cUsuario.js";
import { iRepositorio } from "./interfaces/iRepositorio.js";
import { mGestorUsuarios } from "./models/mGestorUsuarios.js";
import { mInventario } from "./models/mInventario.js";
import { rLocalStorage } from "./repositories/rLocalStorage.js";
import { rSupabase } from "./repositories/rSupabase.js";
import {
  estaSupabaseConfigurado,
  obtenerClienteSupabase,
} from "./services/sSupabase.js";
import { vAuth } from "./views/vAuth.js";
import { vInventario } from "./views/vInventario.js";
import { vProducto } from "./views/vProducto.js";
import { vUsuario } from "./views/vUsuario.js";

function registrarServiceWorker(): void {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      const swUrl = new URL("./sw.js", window.location.href).href;
      navigator.serviceWorker.register(swUrl).catch((err) => {
        console.warn("No se pudo registrar el Service Worker:", err);
      });
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const clienteSupabase = estaSupabaseConfigurado()
    ? obtenerClienteSupabase()
    : null;
  const repoNube = clienteSupabase ? new rSupabase(clienteSupabase) : null;
  const repositorio: iRepositorio = repoNube ?? new rLocalStorage();
  const esModoNube = repoNube !== null;

  const modeloInventario = new mInventario(esModoNube);
  const gestorUsuarios = new mGestorUsuarios();

  const vistaInventario = new vInventario();
  const vistaProducto = new vProducto();
  const vistaUsuario = new vUsuario();
  const vistaAuth = esModoNube ? new vAuth() : null;

  const controladorInventario = new cInventario(
    modeloInventario,
    vistaInventario,
    repositorio
  );

  const controladorProducto = new cProducto(
    modeloInventario,
    vistaProducto,
    repositorio,
    (mensaje) => {
      controladorInventario.refrescarVistas();
      controladorInventario.notificar(mensaje);
    }
  );

  controladorInventario.registrarEditorProducto((codigo) => {
    controladorProducto.abrirEdicion(codigo);
  });

  const controladorUsuario = new cUsuario(
    gestorUsuarios,
    vistaUsuario,
    {
      alCambiarSesion: (usuario) => {
        controladorInventario.establecerUsuarioActual(usuario);
      },
      alNotificar: (mensaje) => {
        controladorInventario.notificar(mensaje);
      },
      alSolicitarConfirmacion: (titulo, mensaje, alConfirmar, textoBoton) => {
        vistaInventario.abrirConfirmacion(
          titulo,
          mensaje,
          alConfirmar,
          textoBoton
        );
      },
    },
    vistaAuth,
    repoNube
  );

  controladorInventario.iniciar();
  controladorUsuario.iniciar();
  registrarServiceWorker();
});
