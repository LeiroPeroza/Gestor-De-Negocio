export class vUsuario {
    // Pantalla de acceso (Login / Configuración Inicial)
    pantallaLogin = document.getElementById("pantalla-login");
    bloqueLogin = document.getElementById("bloque-login");
    bloqueSetup = document.getElementById("bloque-setup-admin");
    formLogin = document.getElementById("form-login");
    inputLoginUsuario = document.getElementById("login-usuario");
    inputLoginPin = document.getElementById("login-pin");
    errorLogin = document.getElementById("error-login");
    formSetup = document.getElementById("form-setup-admin");
    inputSetupNombre = document.getElementById("setup-nombre");
    inputSetupUsuario = document.getElementById("setup-usuario");
    inputSetupPin = document.getElementById("setup-pin");
    errorSetup = document.getElementById("error-setup");
    // Sesión en barra lateral
    sesionNombre = document.getElementById("sesion-nombre");
    sesionRol = document.getElementById("sesion-rol");
    btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
    // Gestión de usuarios
    errorUsuario = document.getElementById("error-usuario");
    inputNombre = document.getElementById("input-usr-nombre");
    inputUsuario = document.getElementById("input-usr-usuario");
    inputPin = document.getElementById("input-usr-pin");
    selectRol = document.getElementById("input-usr-rol");
    grupoCaja = document.getElementById("grupo-usr-caja");
    inputCaja = document.getElementById("input-usr-caja");
    formCrearUsuario = document.getElementById("form-crear-usuario");
    btnCrearUsuario = document.getElementById("btn-crear-usuario");
    cuerpoTablaUsuarios = document.getElementById("cuerpo-tabla-usuarios");
    // Cambio de PIN propio
    formCambiarPin = document.getElementById("form-cambiar-pin");
    errorCambioPin = document.getElementById("error-cambio-pin");
    inputPinActual = document.getElementById("input-pin-actual");
    inputPinNuevo = document.getElementById("input-pin-nuevo");
    btnCambiarPin = document.getElementById("btn-cambiar-pin");
    constructor() {
        this.selectRol?.addEventListener("change", () => this.actualizarCampoCaja());
        this.actualizarCampoCaja();
        this.registrarBotonesVerPassword();
    }
    registrarBotonesVerPassword() {
        document.addEventListener("click", (e) => {
            const objetivo = e.target;
            const boton = objetivo?.closest("[data-toggle-password]");
            if (!boton?.dataset.togglePassword)
                return;
            const input = document.getElementById(boton.dataset.togglePassword);
            if (!input)
                return;
            const mostrar = input.type === "password";
            input.type = mostrar ? "text" : "password";
            boton.setAttribute("aria-pressed", String(mostrar));
            boton.setAttribute("aria-label", mostrar ? "Ocultar PIN" : "Mostrar PIN");
            const iconoAbrir = boton.querySelector(".icono-ojo-abrir");
            const iconoOcultar = boton.querySelector(".icono-ojo-ocultar");
            if (iconoAbrir)
                iconoAbrir.hidden = mostrar;
            if (iconoOcultar)
                iconoOcultar.hidden = !mostrar;
        });
    }
    ocultarTodosLosPin() {
        document
            .querySelectorAll("[data-toggle-password]")
            .forEach((boton) => {
            const idInput = boton.dataset.togglePassword;
            if (!idInput)
                return;
            const input = document.getElementById(idInput);
            if (input)
                input.type = "password";
            boton.setAttribute("aria-pressed", "false");
            boton.setAttribute("aria-label", "Mostrar PIN");
            const iconoAbrir = boton.querySelector(".icono-ojo-abrir");
            const iconoOcultar = boton.querySelector(".icono-ojo-ocultar");
            if (iconoAbrir)
                iconoAbrir.hidden = false;
            if (iconoOcultar)
                iconoOcultar.hidden = true;
        });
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
        document.body.classList.add("sin-sesion");
        this.ocultarTodosLosPin();
        this.limpiarErrorLogin();
        if (this.bloqueSetup)
            this.bloqueSetup.hidden = true;
        if (this.bloqueLogin)
            this.bloqueLogin.hidden = false;
        if (this.pantallaLogin)
            this.pantallaLogin.hidden = false;
        this.inputLoginUsuario?.focus();
    }
    mostrarConfiguracionInicial() {
        document.body.classList.add("sin-sesion");
        this.ocultarTodosLosPin();
        this.limpiarErrorSetup();
        if (this.bloqueLogin)
            this.bloqueLogin.hidden = true;
        if (this.bloqueSetup)
            this.bloqueSetup.hidden = false;
        if (this.pantallaLogin)
            this.pantallaLogin.hidden = false;
        this.inputSetupNombre?.focus();
    }
    ocultarLogin() {
        document.body.classList.remove("sin-sesion");
        this.ocultarTodosLosPin();
        if (this.pantallaLogin)
            this.pantallaLogin.hidden = true;
        this.limpiarErrorLogin();
        this.limpiarErrorSetup();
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
        this.ocultarTodosLosPin();
        this.limpiarErrorLogin();
    }
    mostrarErrorSetup(mensaje) {
        if (!this.errorSetup)
            return;
        this.errorSetup.textContent = mensaje;
        this.errorSetup.hidden = false;
    }
    limpiarErrorSetup() {
        if (!this.errorSetup)
            return;
        this.errorSetup.textContent = "";
        this.errorSetup.hidden = true;
    }
    limpiarFormularioSetup() {
        if (this.inputSetupNombre)
            this.inputSetupNombre.value = "";
        if (this.inputSetupUsuario)
            this.inputSetupUsuario.value = "";
        if (this.inputSetupPin)
            this.inputSetupPin.value = "";
        this.ocultarTodosLosPin();
        this.limpiarErrorSetup();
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
                ? "badge-neutro badge-admin"
                : "badge-neutro";
            const botonAccion = esActual
                ? '<span class="detalle-secundario">Sesión actual</span>'
                : `<button type="button" class="btn btn-texto btn-peligro-texto" data-eliminar-usuario-id="${this.escaparHtml(usr.id)}" aria-label="Eliminar usuario ${this.escaparHtml(usr.nombre)}">Eliminar</button>`;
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
        this.ocultarTodosLosPin();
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
    limpiarFormularioCambioPin() {
        if (this.inputPinActual)
            this.inputPinActual.value = "";
        if (this.inputPinNuevo)
            this.inputPinNuevo.value = "";
        this.ocultarTodosLosPin();
        this.limpiarErrorCambioPin();
    }
    mostrarErrorCambioPin(mensaje) {
        if (!this.errorCambioPin)
            return;
        this.errorCambioPin.textContent = mensaje;
        this.errorCambioPin.hidden = false;
    }
    limpiarErrorCambioPin() {
        if (!this.errorCambioPin)
            return;
        this.errorCambioPin.textContent = "";
        this.errorCambioPin.hidden = true;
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
    onConfigurarAdminInicial(callback) {
        this.formSetup?.addEventListener("submit", (e) => {
            e.preventDefault();
            callback({
                nombre: this.inputSetupNombre?.value ?? "",
                usuario: this.inputSetupUsuario?.value ?? "",
                pin: this.inputSetupPin?.value ?? "",
            });
        });
    }
    onLogout(callback) {
        this.btnCerrarSesion?.addEventListener("click", callback);
    }
    onCrearUsuario(callback) {
        const manejar = (e) => {
            e.preventDefault();
            const rol = this.selectRol?.value === "admin" ? "admin" : "cajero";
            callback({
                nombre: this.inputNombre?.value ?? "",
                usuario: this.inputUsuario?.value ?? "",
                pin: this.inputPin?.value ?? "",
                rol,
                cajaAsignada: this.inputCaja?.value ?? "Caja 1",
            });
        };
        if (this.formCrearUsuario) {
            this.formCrearUsuario.addEventListener("submit", manejar);
        }
        else {
            this.btnCrearUsuario?.addEventListener("click", manejar);
        }
    }
    onCambiarMiPin(callback) {
        const manejar = (e) => {
            e.preventDefault();
            callback(this.inputPinActual?.value ?? "", this.inputPinNuevo?.value ?? "");
        };
        if (this.formCambiarPin) {
            this.formCambiarPin.addEventListener("submit", manejar);
        }
        else {
            this.btnCambiarPin?.addEventListener("click", manejar);
        }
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
