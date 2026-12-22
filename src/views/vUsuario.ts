import {
  iCredencialesLogin,
  iDatosConfigInicial,
  iDatosNuevoUsuario,
  iUsuario,
  RolUsuario,
} from "../interfaces/iUsuario.js";
import { mUsuario } from "../models/mUsuario.js";

export class vUsuario implements iUsuario {
  // Pantalla de acceso (Login / Configuración Inicial)
  private pantallaLogin = document.getElementById("pantalla-login");
  private bloqueLogin = document.getElementById("bloque-login");
  private bloqueSetup = document.getElementById("bloque-setup-admin");

  private formLogin = document.getElementById(
    "form-login"
  ) as HTMLFormElement | null;
  private inputLoginUsuario = document.getElementById(
    "login-usuario"
  ) as HTMLInputElement | null;
  private inputLoginPin = document.getElementById(
    "login-pin"
  ) as HTMLInputElement | null;
  private errorLogin = document.getElementById("error-login");

  private formSetup = document.getElementById(
    "form-setup-admin"
  ) as HTMLFormElement | null;
  private inputSetupNombre = document.getElementById(
    "setup-nombre"
  ) as HTMLInputElement | null;
  private inputSetupUsuario = document.getElementById(
    "setup-usuario"
  ) as HTMLInputElement | null;
  private inputSetupPin = document.getElementById(
    "setup-pin"
  ) as HTMLInputElement | null;
  private errorSetup = document.getElementById("error-setup");

  // Sesión en barra lateral
  private sesionNombre = document.getElementById("sesion-nombre");
  private sesionRol = document.getElementById("sesion-rol");
  private btnCerrarSesion = document.getElementById("btn-cerrar-sesion");

  // Gestión de usuarios
  private errorUsuario = document.getElementById("error-usuario");
  private inputNombre = document.getElementById(
    "input-usr-nombre"
  ) as HTMLInputElement | null;
  private inputUsuario = document.getElementById(
    "input-usr-usuario"
  ) as HTMLInputElement | null;
  private inputPin = document.getElementById(
    "input-usr-pin"
  ) as HTMLInputElement | null;
  private selectRol = document.getElementById(
    "input-usr-rol"
  ) as HTMLSelectElement | null;
  private grupoCaja = document.getElementById("grupo-usr-caja");
  private inputCaja = document.getElementById(
    "input-usr-caja"
  ) as HTMLInputElement | null;
  private formCrearUsuario = document.getElementById(
    "form-crear-usuario"
  ) as HTMLFormElement | null;
  private btnCrearUsuario = document.getElementById("btn-crear-usuario");
  private cuerpoTablaUsuarios = document.getElementById(
    "cuerpo-tabla-usuarios"
  );

  // Cambio de PIN propio
  private formCambiarPin = document.getElementById(
    "form-cambiar-pin"
  ) as HTMLFormElement | null;
  private errorCambioPin = document.getElementById("error-cambio-pin");
  private inputPinActual = document.getElementById(
    "input-pin-actual"
  ) as HTMLInputElement | null;
  private inputPinNuevo = document.getElementById(
    "input-pin-nuevo"
  ) as HTMLInputElement | null;
  private btnCambiarPin = document.getElementById("btn-cambiar-pin");

  constructor() {
    this.selectRol?.addEventListener("change", () =>
      this.actualizarCampoCaja()
    );
    this.actualizarCampoCaja();
    this.registrarBotonesVerPassword();
  }

  private registrarBotonesVerPassword(): void {
    document.addEventListener("click", (e: MouseEvent) => {
      const objetivo = e.target as HTMLElement | null;
      const boton = objetivo?.closest<HTMLButtonElement>(
        "[data-toggle-password]"
      );
      if (!boton?.dataset.togglePassword) return;

      const input = document.getElementById(
        boton.dataset.togglePassword
      ) as HTMLInputElement | null;
      if (!input) return;

      const mostrar = input.type === "password";
      input.type = mostrar ? "text" : "password";
      boton.setAttribute("aria-pressed", String(mostrar));
      boton.setAttribute("aria-label", mostrar ? "Ocultar PIN" : "Mostrar PIN");

      const iconoAbrir = boton.querySelector<HTMLElement>(".icono-ojo-abrir");
      const iconoOcultar =
        boton.querySelector<HTMLElement>(".icono-ojo-ocultar");
      if (iconoAbrir) iconoAbrir.hidden = mostrar;
      if (iconoOcultar) iconoOcultar.hidden = !mostrar;
    });
  }

  private ocultarTodosLosPin(): void {
    document
      .querySelectorAll<HTMLButtonElement>("[data-toggle-password]")
      .forEach((boton) => {
        const idInput = boton.dataset.togglePassword;
        if (!idInput) return;
        const input = document.getElementById(
          idInput
        ) as HTMLInputElement | null;
        if (input) input.type = "password";

        boton.setAttribute("aria-pressed", "false");
        boton.setAttribute("aria-label", "Mostrar PIN");
        const iconoAbrir = boton.querySelector<HTMLElement>(".icono-ojo-abrir");
        const iconoOcultar =
          boton.querySelector<HTMLElement>(".icono-ojo-ocultar");
        if (iconoAbrir) iconoAbrir.hidden = false;
        if (iconoOcultar) iconoOcultar.hidden = true;
      });
  }

  private actualizarCampoCaja(): void {
    const esCajero = this.selectRol?.value !== "admin";
    if (this.grupoCaja) {
      this.grupoCaja.hidden = !esCajero;
    }
  }

  private escaparHtml(texto: string): string {
    return texto
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  mostrarLogin(): void {
    document.body.classList.add("sin-sesion");
    this.ocultarTodosLosPin();
    this.limpiarErrorLogin();
    if (this.bloqueSetup) this.bloqueSetup.hidden = true;
    if (this.bloqueLogin) this.bloqueLogin.hidden = false;
    if (this.pantallaLogin) this.pantallaLogin.hidden = false;
    this.inputLoginUsuario?.focus();
  }

   mostrarConfiguracionInicial(): void {
    document.body.classList.add("sin-sesion");
    this.ocultarTodosLosPin();
    this.limpiarErrorSetup();
    if (this.bloqueLogin) this.bloqueLogin.hidden = true;
    if (this.bloqueSetup) this.bloqueSetup.hidden = false;
    if (this.pantallaLogin) this.pantallaLogin.hidden = false;
    this.inputSetupNombre?.focus();
  }

 ocultarLogin(): void {
    document.body.classList.remove("sin-sesion");
    this.ocultarTodosLosPin();
    if (this.pantallaLogin) this.pantallaLogin.hidden = true;
    this.limpiarErrorLogin();
    this.limpiarErrorSetup();
  }

  mostrarErrorLogin(mensaje: string): void {
    if (!this.errorLogin) return;
    this.errorLogin.textContent = mensaje;
    this.errorLogin.hidden = false;
  }

  limpiarErrorLogin(): void {
    if (!this.errorLogin) return;
    this.errorLogin.textContent = "";
    this.errorLogin.hidden = true;
  }

  limpiarFormularioLogin(): void {
    if (this.inputLoginUsuario) this.inputLoginUsuario.value = "";
    if (this.inputLoginPin) this.inputLoginPin.value = "";
    this.ocultarTodosLosPin();
    this.limpiarErrorLogin();
  }

  mostrarErrorSetup(mensaje: string): void {
    if (!this.errorSetup) return;
    this.errorSetup.textContent = mensaje;
    this.errorSetup.hidden = false;
  }

  limpiarErrorSetup(): void {
    if (!this.errorSetup) return;
    this.errorSetup.textContent = "";
    this.errorSetup.hidden = true;
  }

  limpiarFormularioSetup(): void {
    if (this.inputSetupNombre) this.inputSetupNombre.value = "";
    if (this.inputSetupUsuario) this.inputSetupUsuario.value = "";
    if (this.inputSetupPin) this.inputSetupPin.value = "";
    this.ocultarTodosLosPin();
    this.limpiarErrorSetup();
  }

  actualizarBarraSesion(usuario: mUsuario | null): void {
    if (this.sesionNombre) {
      this.sesionNombre.textContent = usuario ? usuario.nombre : "Sin sesión";
    }
    if (this.sesionRol) {
      this.sesionRol.textContent = usuario ? usuario.etiquetaRol() : "Invitado";
    }
  }

  renderizarUsuarios(usuarios: mUsuario[], usuarioActual: mUsuario): void {
    if (!this.cuerpoTablaUsuarios) return;

    this.cuerpoTablaUsuarios.innerHTML = usuarios
      .map((usr) => {
        const esActual = usr.id === usuarioActual.id;
        const claseRol =
          usr.rol() === "admin"
            ? "badge-neutro badge-admin"
            : "badge-neutro";
        const botonAccion = esActual
          ? '<span class="detalle-secundario">Sesión actual</span>'
          : `<button type="button" class="btn btn-texto btn-peligro-texto" data-eliminar-usuario-id="${this.escaparHtml(
              usr.id
            )}" aria-label="Eliminar usuario ${this.escaparHtml(
              usr.nombre
            )}">Eliminar</button>`;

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

  limpiarFormularioUsuario(): void {
    if (this.inputNombre) this.inputNombre.value = "";
    if (this.inputUsuario) this.inputUsuario.value = "";
    if (this.inputPin) this.inputPin.value = "";
    if (this.selectRol) this.selectRol.value = "cajero";
    if (this.inputCaja) this.inputCaja.value = "Caja 1";
    this.ocultarTodosLosPin();
    this.actualizarCampoCaja();
    this.limpiarErrorUsuario();
  }

  mostrarErrorUsuario(mensaje: string): void {
    if (!this.errorUsuario) return;
    this.errorUsuario.textContent = mensaje;
    this.errorUsuario.hidden = false;
  }

  limpiarErrorUsuario(): void {
    if (!this.errorUsuario) return;
    this.errorUsuario.textContent = "";
    this.errorUsuario.hidden = true;
  }

  limpiarFormularioCambioPin(): void {
    if (this.inputPinActual) this.inputPinActual.value = "";
    if (this.inputPinNuevo) this.inputPinNuevo.value = "";
    this.ocultarTodosLosPin();
    this.limpiarErrorCambioPin();
  }

  mostrarErrorCambioPin(mensaje: string): void {
    if (!this.errorCambioPin) return;
    this.errorCambioPin.textContent = mensaje;
    this.errorCambioPin.hidden = false;
  }

  limpiarErrorCambioPin(): void {
    if (!this.errorCambioPin) return;
    this.errorCambioPin.textContent = "";
    this.errorCambioPin.hidden = true;
  }

  onLogin(callback: (credenciales: iCredencialesLogin) => void): void {
    this.formLogin?.addEventListener("submit", (e: SubmitEvent) => {
      e.preventDefault();
      callback({
        usuario: this.inputLoginUsuario?.value ?? "",
        pin: this.inputLoginPin?.value ?? "",
      });
    });
  }

  onConfigurarAdminInicial(
    callback: (datos: iDatosConfigInicial) => void
  ): void {
    this.formSetup?.addEventListener("submit", (e: SubmitEvent) => {
      e.preventDefault();
      callback({
        nombre: this.inputSetupNombre?.value ?? "",
        usuario: this.inputSetupUsuario?.value ?? "",
        pin: this.inputSetupPin?.value ?? "",
      });
    });
  }

  onLogout(callback: () => void): void {
    this.btnCerrarSesion?.addEventListener("click", callback);
  }

  onCrearUsuario(callback: (datos: iDatosNuevoUsuario) => void): void {
    const manejar = (e: Event): void => {
      e.preventDefault();
      const rol: RolUsuario =
        this.selectRol?.value === "admin" ? "admin" : "cajero";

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
    } else {
      this.btnCrearUsuario?.addEventListener("click", manejar);
    }
  }

  onCambiarMiPin(
    callback: (pinActual: string, pinNuevo: string) => void
  ): void {
    const manejar = (e: Event): void => {
      e.preventDefault();
      callback(
        this.inputPinActual?.value ?? "",
        this.inputPinNuevo?.value ?? ""
      );
    };

    if (this.formCambiarPin) {
      this.formCambiarPin.addEventListener("submit", manejar);
    } else {
      this.btnCambiarPin?.addEventListener("click", manejar);
    }
  }

  onSolicitarEliminarUsuario(callback: (id: string) => void): void {
    this.cuerpoTablaUsuarios?.addEventListener("click", (e: MouseEvent) => {
      const objetivo = e.target as HTMLElement | null;
      const boton = objetivo?.closest<HTMLButtonElement>(
        "[data-eliminar-usuario-id]"
      );
      if (!boton?.dataset.eliminarUsuarioId) return;
      callback(boton.dataset.eliminarUsuarioId);
    });
  }
}