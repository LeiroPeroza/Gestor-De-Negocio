import { cInventario } from "./controllers/cInventario.js";
import { cProducto } from "./controllers/cProducto.js";
import { mInventario } from "./models/mInventario.js";
import { vInventario } from "./views/vInventario.js";
import { vProducto } from "./views/vProducto.js";

document.addEventListener("DOMContentLoaded", () => {
  const modeloInventario = new mInventario();
  const vistaInventario = new vInventario();
  const vistaProducto = new vProducto();

  const controladorInventario = new cInventario(
    modeloInventario,
    vistaInventario
  );

  const controladorProducto = new cProducto(
    modeloInventario,
    vistaProducto,
    (mensaje) => {
      controladorInventario.refrescarVistas();
      controladorInventario.notificar(mensaje);
    }
  );

  controladorInventario.registrarEditorProducto((codigo) => {
    controladorProducto.abrirEdicion(codigo);
  });

  controladorInventario.iniciar();
});