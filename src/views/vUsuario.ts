import {
  iInvitacionOperador,
  iPerfilNube,
} from "../interfaces/iRepositorio.js";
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
  private modoNube: boolean = false;
  private callbackEliminarInvitacion: ((id: string) => void) | null = null;

  constructor() {
    this.selectRol?.addEventListener("change", () =>
      this.actualizarCampoCaja()
    );
    this.actualizarCampoCaja();
    this.registrarBotonesVerPassword();
    this.registrarEliminarInvitacion();
  }

  private registrarEliminarInvitacion(): void {
    this.cuerpoTablaUsuarios?.addEventListener("click", (e: MouseEvent) => {
      const objetivo = e.target as HTMLElement | null;
      const boton = objetivo?.closest<HTMLButtonElement>(
        "[data-eliminar-invitacion-id]"
      );
      if (!boton?.dataset.eliminarInvitacionId) return;
      this.callbackEliminarInvitacion?.(boton.dataset.eliminarInvitacionId);
    });
  }

  onSolicitarEliminarInvitacion(callback: (id: string) => void): void {
    this.callbackEliminarInvitacion = callback;
  }

  configurarModoNube(esNube: boolean): void {
    this.modoNube = esNube;
    const lblUsuario = document.querySelector<HTMLLabelElement>(
      'label[for="input-usr-usuario"]'
    );
    const lblPin = document.querySelector<HTMLLabelElement>(
      'label[for="input-usr-pin"]'
    );
    const grupoPinActual = this.inputPinActual?.closest<HTMLElement>(
      ".campo-formulario"
    );
    const lblPinNuevo = document.querySelector<HTMLLabelElement>(
      'label[for="input-pin-nuevo"]'
    );
    const tituloCambio = document.querySelector<HTMLElement>(
      "#pantalla-usuarios .cabecera-secundaria h3"
    );

    if (esNube) {
      if (lblUsuario) lblUsuario.textContent = "Correo electrónico a invitar";
      if (this.inputUsuario) this.inputUsuario.placeholder = "correo@ejemplo.com";
      if (lblPin) lblPin.closest<HTMLElement>(".campo-formulario")?.setAttribute("hidden", "");
      if (grupoPinActual) grupoPinActual.hidden = true;
      if (lblPinNuevo) lblPinNuevo.textContent = "Nueva contraseña (mín. 6 caracteres)";
      if (tituloCambio) tituloCambio.textContent = "Cambiar mi contraseña";
      if (this.btnCrearUsuario) this.btnCrearUsuario.textContent = "Invitar operador";
      if (this.btnCambiarPin) this.btnCambiarPin.textContent = "Actualizar contraseña";
    } else {
      if (lblUsuario) lblUsuario.textContent = "Usuario de acceso";
      if (this.inputUsuario) this.inputUsuario.placeholder = "Ej: maria";
      if (lblPin) lblPin.closest<HTMLElement>(".campo-formulario")?.removeAttribute("hidden");
      if (grupoPinActual) grupoPinActual.hidden = false;
      if (lblPinNuevo) lblPinNuevo.textContent = "Nuevo PIN (mín. 4 caracteres)";
      if (tituloCambio) tituloCambio.textContent = "Cambiar mi PIN de acceso";
      if (this.btnCrearUsuario) this.btnCrearUsuario.textContent = "Crear usuario";
      if (this.btnCambiarPin) this.btnCambiarPin.textContent = "Actualizar PIN";
    }
  }

  renderizarEquipoNube(
    perfiles: iPerfilNube[],
    invitaciones: iInvitacionOperador[],
    usuarioActualId: string
  ): void {
    if (!this.cuerpoTablaUsuarios) return;

    const filasPerfiles = perfiles.map((p) => {
      const esActual = p.id === usuarioActualId;
      const claseRol =
        p.rol === "ADMIN" ? "badge-neutro badge-admin" : "badge-neutro";
      const etiquetaRol = p.rol === "ADMIN" ? "Administrador" : "Operador";
      const asignacion = p.activo
        ? p.rol === "ADMIN"
          ? "Acceso total"
          : `Asignado a ${p.cajaAsignada}`
        : "Desactivado";
      const accion = esActual
        ? '<span class="detalle-secundario">Sesión actual</span>'
        : p.activo
          ? `<button type="button" class="btn btn-texto btn-peligro-texto" data-eliminar-usuario-id="${this.escaparHtml(
              p.id
            )}" aria-label="Desactivar usuario ${this.escaparHtml(
              p.nombre
            )}">Desactivar</button>`
          : '<span class="detalle-secundario">Inactivo</span>';

      return `
        <tr>
          <td><strong>${this.escaparHtml(p.nombre)}</strong></td>
          <td>${this.escaparHtml(p.correo)}</td>
          <td><span class="${claseRol}">${etiquetaRol}</span></td>
          <td>${this.escaparHtml(asignacion)}</td>
          <td class="celda-numero">${accion}</td>
        </tr>
      `;
    });

    const filasInv = invitaciones.map((inv) => {
      const etiquetaRol = inv.rol === "ADMIN" ? "Administrador" : "Operador";
      return `
        <tr>
          <td><strong>${this.escaparHtml(inv.nombre)}</strong><span class="detalle-secundario">Invitación pendiente</span></td>
          <td>${this.escaparHtml(inv.correo)}</td>
          <td><span class="badge-neutro badge-aviso">${etiquetaRol}</span></td>
          <td>${this.escaparHtml(inv.cajaAsignada)}</td>
          <td class="celda-numero"><button type="button" class="btn btn-texto btn-peligro-texto" data-eliminar-invitacion-id="${this.escaparHtml(
            inv.id
          )}" aria-label="Cancelar invitación de ${this.escaparHtml(
            inv.nombre
          )}">Cancelar</button></td>
        </tr>
      `;
    });

    this.cuerpoTablaUsuarios.innerHTML = [...filasPerfiles, ...filasInv].join(
      ""
    );
  }

  get esModoNube(): boolean {
    return this.modoNube;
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