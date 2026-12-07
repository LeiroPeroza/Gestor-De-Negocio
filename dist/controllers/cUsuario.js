export class cUsuario {
    gestor;
    vista;
    callbacks;
    constructor(gestor, vista, callbacks) {
        this.gestor = gestor;
        this.vista = vista;
        this.callbacks = callbacks;
        this.vista.onLogin((credenciales) => this.manejarLogin(credenciales));
        this.vista.onLogout(() => this.manejarLogout());
        this.vista.onCrearUsuario((datos) => this.manejarCrearUsuario(datos));
        this.vista.onSolicitarEliminarUsuario((id) => this.solicitarEliminarUsuario(id));
    }
    iniciar() {
        const actual = this.gestor.usuarioActual;
        if (actual) {
            this.vista.ocultarLogin();
            this.vista.actualizarBarraSesion(actual);
            this.vista.renderizarUsuarios(this.gestor.listaUsuarios, actual);
            this.callbacks.alCambiarSesion(actual);
            return;
        }
        this.vista.actualizarBarraSesion(null);
        this.vista.mostrarLogin();
        this.callbacks.alCambiarSesion(null);
    }
    manejarLogin(credenciales) {
        this.vista.limpiarErrorLogin();
        const resultado = this.gestor.iniciarSesion(credenciales.usuario, credenciales.pin);
        if (!resultado.ok || !resultado.usuario) {
            this.vista.mostrarErrorLogin(resultado.mensaje);
            return;
        }
        this.vista.limpiarFormularioLogin();
        this.vista.ocultarLogin();
        this.vista.actualizarBarraSesion(resultado.usuario);
        this.vista.renderizarUsuarios(this.gestor.listaUsuarios, resultado.usuario);
        this.callbacks.alCambiarSesion(resultado.usuario);
        this.callbacks.alNotificar(resultado.mensaje);
    }
    manejarLogout() {
        this.gestor.cerrarSesion();
        this.vista.actualizarBarraSesion(null);
        this.vista.limpiarFormularioLogin();
        this.vista.mostrarLogin();
        this.callbacks.alCambiarSesion(null);
    }
    manejarCrearUsuario(datos) {
        this.vista.limpiarErrorUsuario();
        const actual = this.gestor.usuarioActual;
        if (!actual || !actual.puedeGestionarUsuarios()) {
            this.vista.mostrarErrorUsuario("No tienes permisos de Administrador para crear operadores.");
            return;
        }
        const resultado = this.gestor.crearUsuario(datos);
        if (!resultado.ok) {
            this.vista.mostrarErrorUsuario(resultado.mensaje);
            return;
        }
        this.vista.limpiarFormularioUsuario();
        this.vista.renderizarUsuarios(this.gestor.listaUsuarios, actual);
        this.callbacks.alNotificar(resultado.mensaje);
    }
    solicitarEliminarUsuario(id) {
        const actual = this.gestor.usuarioActual;
        if (!actual || !actual.puedeGestionarUsuarios())
            return;
        const objetivo = this.gestor.buscarPorId(id);
        if (!objetivo)
            return;
        this.callbacks.alSolicitarConfirmacion("Eliminar operador", `¿Seguro que deseas eliminar al usuario "${objetivo.nombre}" (${objetivo.etiquetaRol()})? Ya no podrá iniciar sesión.`, () => {
            const resultado = this.gestor.eliminarUsuario(id);
            const sesionVigente = this.gestor.usuarioActual;
            if (sesionVigente) {
                this.vista.renderizarUsuarios(this.gestor.listaUsuarios, sesionVigente);
            }
            this.callbacks.alNotificar(resultado.mensaje);
        }, "Eliminar usuario");
    }
}
