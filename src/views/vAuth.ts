export type TabAuthNube = "login" | "registro";

export interface iDatosLoginNube {
  correo: string;
  password: string;
}

export interface iDatosRegistroNube {
  nombre: string;
  nombreNegocio: string;
  correo: string;
  password: string;
}

export interface iDatosCompletarNegocio {
  nombre: string;
  nombreNegocio: string;
}

export class vAuth {
  private pantallaLogin = document.getElementById("pantalla-login");
  private bloqueLocalLogin = document.getElementById("bloque-login");
  private bloqueLocalSetup = document.getElementById("bloque-setup-admin");

  private bloqueAuthNube = document.getElementById("bloque-auth-nube");
  private tabLogin = document.getElementById("tab-auth-login");
  private tabRegistro = document.getElementById("tab-auth-registro");

  private formLoginNube = document.getElementById(
    "form-login-nube"
  ) as HTMLFormElement | null;
  private inputLoginCorreo = document.getElementById(
    "auth-login-correo"
  ) as HTMLInputElement | null;
  private inputLoginPassword = document.getElementById(
    "auth-login-password"
  ) as HTMLInputElement | null;
  private btnLoginNube = document.getElementById(
    "btn-auth-login"
  ) as HTMLButtonElement | null;

  private formRegistroNube = document.getElementById(
    "form-registro-nube"
  ) as HTMLFormElement | null;
  private inputRegNombre = document.getElementById(
    "auth-reg-nombre"
  ) as HTMLInputElement | null;
  private inputRegNegocio = document.getElementById(
    "auth-reg-negocio"
  ) as HTMLInputElement | null;
  private inputRegCorreo = document.getElementById(
    "auth-reg-correo"
  ) as HTMLInputElement | null;
  private inputRegPassword = document.getElementById(
    "auth-reg-password"
  ) as HTMLInputElement | null;
  private btnRegistroNube = document.getElementById(
    "btn-auth-registro"
  ) as HTMLButtonElement | null;

  private errorAuthNube = document.getElementById("error-auth-nube");
  private estadoAuthNube = document.getElementById("estado-auth-nube");

  private bloqueCompletarNegocio = document.getElementById(
    "bloque-completar-negocio"
  );
  private formCompletar = document.getElementById(
    "form-completar-negocio"
  ) as HTMLFormElement | null;
  private inputCompNombre = document.getElementById(
    "comp-nombre"
  ) as HTMLInputElement | null;
  private inputCompNegocio = document.getElementById(
    "comp-negocio"
  ) as HTMLInputElement | null;
  private btnCompletar = document.getElementById(
    "btn-completar-negocio"
  ) as HTMLButtonElement | null;
  private btnCompletarSalir = document.getElementById("btn-completar-salir");
  private errorCompletar = document.getElementById("error-completar-negocio");
  private textoCorreoCompletar = document.getElementById(
    "comp-correo-usuario"
  );

  constructor() {
    this.tabLogin?.addEventListener("click", () => this.cambiarTab("login"));
    this.tabRegistro?.addEventListener("click", () =>
      this.cambiarTab("registro")
    );
  }

  cambiarTab(tab: TabAuthNube): void {
    const esLogin = tab === "login";
    this.tabLogin?.classList.toggle("activo", esLogin);
    this.tabLogin?.setAttribute("aria-selected", String(esLogin));
    this.tabRegistro?.classList.toggle("activo", !esLogin);
    this.tabRegistro?.setAttribute("aria-selected", String(!esLogin));

    if (this.formLoginNube) this.formLoginNube.hidden = !esLogin;
    if (this.formRegistroNube) this.formRegistroNube.hidden = esLogin;
    this.limpiarMensajes();

    if (esLogin) {
      this.inputLoginCorreo?.focus();
    } else {
      this.inputRegNombre?.focus();
    }
  }

  mostrarAuthNube(tab: TabAuthNube = "login"): void {
    document.body.classList.add("sin-sesion");
    if (this.bloqueLocalLogin) this.bloqueLocalLogin.hidden = true;
    if (this.bloqueLocalSetup) this.bloqueLocalSetup.hidden = true;
    if (this.bloqueCompletarNegocio) this.bloqueCompletarNegocio.hidden = true;
    if (this.bloqueAuthNube) this.bloqueAuthNube.hidden = false;
    if (this.pantallaLogin) this.pantallaLogin.hidden = false;
    this.cambiarTab(tab);
  }

  mostrarCompletarNegocio(correo: string | null): void {
    document.body.classList.add("sin-sesion");
    if (this.bloqueLocalLogin) this.bloqueLocalLogin.hidden = true;
    if (this.bloqueLocalSetup) this.bloqueLocalSetup.hidden = true;
    if (this.bloqueAuthNube) this.bloqueAuthNube.hidden = true;
    if (this.bloqueCompletarNegocio) this.bloqueCompletarNegocio.hidden = false;
    if (this.pantallaLogin) this.pantallaLogin.hidden = false;
    if (this.textoCorreoCompletar) {
      this.textoCorreoCompletar.textContent = correo
        ? `Sesión verificada: ${correo}`
        : "Tu correo fue confirmado. Completa los datos de tu negocio";
    }
    this.limpiarErrorCompletar();
    this.inputCompNombre?.focus();
  }

  ocultarTodo(): void {
    document.body.classList.remove("sin-sesion");
    if (this.pantallaLogin) this.pantallaLogin.hidden = true;
    this.limpiarMensajes();
    this.limpiarErrorCompletar();
  }

  mostrarError(mensaje: string): void {
    if (!this.errorAuthNube) return;
    this.errorAuthNube.textContent = mensaje;
    this.errorAuthNube.hidden = false;
    if (this.estadoAuthNube) this.estadoAuthNube.hidden = true;
  }

  mostrarEstado(mensaje: string): void {
    if (!this.estadoAuthNube) return;
    this.estadoAuthNube.textContent = mensaje;
    this.estadoAuthNube.hidden = false;
    if (this.errorAuthNube) this.errorAuthNube.hidden = true;
  }

  limpiarMensajes(): void {
    if (this.errorAuthNube) {
      this.errorAuthNube.textContent = "";
      this.errorAuthNube.hidden = true;
    }
    if (this.estadoAuthNube) {
      this.estadoAuthNube.textContent = "";
      this.estadoAuthNube.hidden = true;
    }
  }

  mostrarErrorCompletar(mensaje: string): void {
    if (!this.errorCompletar) return;
    this.errorCompletar.textContent = mensaje;
    this.errorCompletar.hidden = false;
  }

  limpiarErrorCompletar(): void {
    if (!this.errorCompletar) return;
    this.errorCompletar.textContent = "";
    this.errorCompletar.hidden = true;
  }

  establecerCargandoLogin(cargando: boolean): void {
    if (!this.btnLoginNube) return;
    this.btnLoginNube.disabled = cargando;
    this.btnLoginNube.textContent = cargando
      ? "Ingresando..."
      : "Iniciar sesión";
  }

  establecerCargandoRegistro(cargando: boolean): void {
    if (!this.btnRegistroNube) return;
    this.btnRegistroNube.disabled = cargando;
    this.btnRegistroNube.textContent = cargando
      ? "Creando cuenta..."
      : "Crear negocio";
  }

  establecerCargandoCompletar(cargando: boolean): void {
    if (!this.btnCompletar) return;
    this.btnCompletar.disabled = cargando;
    this.btnCompletar.textContent = cargando
      ? "Guardando..."
      : "Completar y entrar";
  }

  onLoginNube(callback: (datos: iDatosLoginNube) => void): void {
    this.formLoginNube?.addEventListener("submit", (e: SubmitEvent) => {
      e.preventDefault();
      callback({
        correo: this.inputLoginCorreo?.value ?? "",
        password: this.inputLoginPassword?.value ?? "",
      });
    });
  }

  onRegistroNube(callback: (datos: iDatosRegistroNube) => void): void {
    this.formRegistroNube?.addEventListener("submit", (e: SubmitEvent) => {
      e.preventDefault();
      callback({
        nombre: this.inputRegNombre?.value ?? "",
        nombreNegocio: this.inputRegNegocio?.value ?? "",
        correo: this.inputRegCorreo?.value ?? "",
        password: this.inputRegPassword?.value ?? "",
      });
    });
  }

  onCompletarNegocio(callback: (datos: iDatosCompletarNegocio) => void): void {
    this.formCompletar?.addEventListener("submit", (e: SubmitEvent) => {
      e.preventDefault();
      callback({
        nombre: this.inputCompNombre?.value ?? "",
        nombreNegocio: this.inputCompNegocio?.value ?? "",
      });
    });
  }

  onSalirDesdeCompletar(callback: () => void): void {
    this.btnCompletarSalir?.addEventListener("click", callback);
  }
}
