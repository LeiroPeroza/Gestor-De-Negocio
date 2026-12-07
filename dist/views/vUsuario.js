export class vUsuario {
    // Login
    pantallaLogin = document.getElementById("pantalla-login");
    formLogin = document.getElementById("form-login");
    inputLoginUsuario = document.getElementById("login-usuario");
    inputLoginPin = document.getElementById("login-pin");
    errorLogin = document.getElementById("error-login");
    // Sesión en barra lateral
    sesionNombre = document.getElementById("sesion-nombre");
    sesionRol = document.getElementById("sesion-rol");
    btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
    // Pantalla de administración de usuarios
    errorUsuario = document.getElementById("error-usuario");
    inputNombre = document.getElementById("input-usr-nombre");
    inputUsuario = document.getElementById("input-usr-usuario");
    inputPin = document.getElementById("input-usr-pin");
    selectRol = document.getElementById("input-usr-rol");
    grupoCaja = document.getElementById("grupo-usr-caja");
    inputCaja = document.getElementById("input-usr-caja");
    btnCrearUsuario = document.getElementById("btn-crear-usuario");
    cuerpoTablaUsuarios = document.getElementById("cuerpo-tabla-usuarios");
    constructor() {
        this.selectRol?.addEventListener("change", () => this.actualizarCampoCaja());
        this.actualizarCampoCaja();
    }
    actualizarCampoCaja() {
        const esCajero = this.selectRol?.value !== "admin";
        if (this.grupoCaja) {
            this.grupoCaja.hidden = !esCajero;
        }
    }
    escaparHtml(texto) {
        return texto
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }
    mostrarLogin() {
        this.limpiarErrorLogin();
        if (this.pantallaLogin)
            this.pantallaLogin.hidden = false;
        this.inputLoginUsuario?.focus();
    }
    ocultarLogin() {
        if (this.pantallaLogin)
            this.pantallaLogin.hidden = true;
        this.limpiarErrorLogin();
    }
    mostrarErrorLogin(mensaje) {
        if (!this.errorLogin)
            return;
        this.errorLogin.textContent = mensaje;
        this.errorLogin.hidden = false;
    }
    limpiarErrorLogin() {
        if (!this.errorLogin)
            return;
        this.errorLogin.textContent = "";
        this.errorLogin.hidden = true;
    }
    limpiarFormularioLogin() {
        if (this.inputLoginUsuario)
            this.inputLoginUsuario.value = "";
        if (this.inputLoginPin)
            this.inputLoginPin.value = "";
        this.limpiarErrorLogin();
    }
    actualizarBarraSesion(usuario) {
        if (this.sesionNombre) {
            this.sesionNombre.textContent = usuario ? usuario.nombre : "Sin sesión";
        }
        if (this.sesionRol) {
            this.sesionRol.textContent = usuario ? usuario.etiquetaRol() : "Invitado";
        }
    }
    renderizarUsuarios(usuarios, usuarioActual) {
        if (!this.cuerpoTablaUsuarios)
            return;
        this.cuerpoTablaUsuarios.innerHTML = usuarios
            .map((usr) => {
            const esActual = usr.id === usuarioActual.id;
            const claseRol = usr.rol() === "admin"
                ? "badge-neutro badge-solido"
                : "badge-neutro";
            const botonAccion = esActual
                ? '<span class="detalle-secundario">Sesión actual</span>'
                : `<button type="button" class="btn btn-texto" data-eliminar-usuario-id="${this.escaparHtml(usr.id)}">Eliminar</button>`;
            return `
          <tr>
            <td><strong>${this.escaparHtml(usr.nombre)}</strong></td>
            <td>${this.escaparHtml(usr.usuario)}</td>
            <td><span class="${claseRol}">${usr.etiquetaRol()}</span></td>
            <td>${this.escaparHtml(usr.detalleAsignacion())}</td>
            <td class="celda-numero">${botonAccion}</td>
          </tr>
        `;
        })
            .join("");
    }
    limpiarFormularioUsuario() {
        if (this.inputNombre)
            this.inputNombre.value = "";
        if (this.inputUsuario)
            this.inputUsuario.value = "";
        if (this.inputPin)
            this.inputPin.value = "";
        if (this.selectRol)
            this.selectRol.value = "cajero";
        if (this.inputCaja)
            this.inputCaja.value = "Caja 1";
        this.actualizarCampoCaja();
        this.limpiarErrorUsuario();
    }
    mostrarErrorUsuario(mensaje) {
        if (!this.errorUsuario)
            return;
        this.errorUsuario.textContent = mensaje;
        this.errorUsuario.hidden = false;
    }
    limpiarErrorUsuario() {
        if (!this.errorUsuario)
            return;
        this.errorUsuario.textContent = "";
        this.errorUsuario.hidden = true;
    }
    onLogin(callback) {
        this.formLogin?.addEventListener("submit", (e) => {
            e.preventDefault();
            callback({
                usuario: this.inputLoginUsuario?.value ?? "",
                pin: this.inputLoginPin?.value ?? "",
            });
        });
    }
    onLogout(callback) {
        this.btnCerrarSesion?.addEventListener("click", callback);
    }
    onCrearUsuario(callback) {
        this.btnCrearUsuario?.addEventListener("click", () => {
            const rol = this.selectRol?.value === "admin" ? "admin" : "cajero";
            callback({
                nombre: this.inputNombre?.value ?? "",
                usuario: this.inputUsuario?.value ?? "",
                pin: this.inputPin?.value ?? "",
                rol,
                cajaAsignada: this.inputCaja?.value ?? "Caja 1",
            });
        });
    }
    onSolicitarEliminarUsuario(callback) {
        this.cuerpoTablaUsuarios?.addEventListener("click", (e) => {
            const objetivo = e.target;
            const boton = objetivo?.closest("[data-eliminar-usuario-id]");
            if (!boton?.dataset.eliminarUsuarioId)
                return;
            callback(boton.dataset.eliminarUsuarioId);
        });
    }
}
