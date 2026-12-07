import { cInventario } from "./controllers/cInventario.js";
import { cProducto } from "./controllers/cProducto.js";
import { cUsuario } from "./controllers/cUsuario.js";
import { mGestorUsuarios } from "./models/mGestorUsuarios.js";
import { mInventario } from "./models/mInventario.js";
import { vInventario } from "./views/vInventario.js";
import { vProducto } from "./views/vProducto.js";
import { vUsuario } from "./views/vUsuario.js";
document.addEventListener("DOMContentLoaded", () => {
    const modeloInventario = new mInventario();
    const gestorUsuarios = new mGestorUsuarios();
    const vistaInventario = new vInventario();
    const vistaProducto = new vProducto();
    const vistaUsuario = new vUsuario();
    const controladorInventario = new cInventario(modeloInventario, vistaInventario);
    const controladorProducto = new cProducto(modeloInventario, vistaProducto, (mensaje) => {
        controladorInventario.refrescarVistas();
        controladorInventario.notificar(mensaje);
    });
    controladorInventario.registrarEditorProducto((codigo) => {
        controladorProducto.abrirEdicion(codigo);
    });
    const controladorUsuario = new cUsuario(gestorUsuarios, vistaUsuario, {
        alCambiarSesion: (usuario) => {
            controladorInventario.establecerUsuarioActual(usuario);
        },
        alNotificar: (mensaje) => {
            controladorInventario.notificar(mensaje);
        },
        alSolicitarConfirmacion: (titulo, mensaje, alConfirmar, textoBoton) => {
            vistaInventario.abrirConfirmacion(titulo, mensaje, alConfirmar, textoBoton);
        },
    });
    controladorInventario.iniciar();
    controladorUsuario.iniciar();
});
