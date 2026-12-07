import {
    iCredencialesLogin,
    iDatosNuevoUsuario,
    iUsuario,
    RolUsuario,
} from "../interfaces/iUsuario.js";
import { mUsuario } from "../models/mUsuario.js";

export class vUsuario implements iUsuario {
    // Login
    private pantallaLogin = document.getElementById("pantalla-login");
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

    // Sesión en barra lateral
    private sesionNombre = document.getElementById("sesion-nombre");
    private sesionRol = document.getElementById("sesion-rol");
    private btnCerrarSesion = document.getElementById("btn-cerrar-sesion");

    // Pantalla de administración de usuarios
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
    private btnCrearUsuario = document.getElementById("btn-crear-usuario");
    private cuerpoTablaUsuarios = document.getElementById(
        "cuerpo-tabla-usuarios"
    );

    constructor() {
        this.selectRol?.addEventListener("change", () =>
            this.actualizarCampoCaja()
        );
        this.actualizarCampoCaja();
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
        this.limpiarErrorLogin();
        if (this.pantallaLogin) this.pantallaLogin.hidden = false;
        this.inputLoginUsuario?.focus();
    }

    ocultarLogin(): void {
        if (this.pantallaLogin) this.pantallaLogin.hidden = true;
        this.limpiarErrorLogin();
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
        this.limpiarErrorLogin();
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
                        ? "badge-neutro badge-solido"
                        : "badge-neutro";
                const botonAccion = esActual
                    ? '<span class="detalle-secundario">Sesión actual</span>'
                    : `<button type="button" class="btn btn-texto" data-eliminar-usuario-id="${this.escaparHtml(
                        usr.id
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

    onLogin(callback: (credenciales: iCredencialesLogin) => void): void {
        this.formLogin?.addEventListener("submit", (e: SubmitEvent) => {
            e.preventDefault();
            callback({
                usuario: this.inputLoginUsuario?.value ?? "",
                pin: this.inputLoginPin?.value ?? "",
            });
        });
    }

    onLogout(callback: () => void): void {
        this.btnCerrarSesion?.addEventListener("click", callback);
    }

    onCrearUsuario(callback: (datos: iDatosNuevoUsuario) => void): void {
        this.btnCrearUsuario?.addEventListener("click", () => {
            const rol: RolUsuario =
                this.selectRol?.value === "admin" ? "admin" : "cajero";

            callback({
                nombre: this.inputNombre?.value ?? "",
                usuario: this.inputUsuario?.value ?? "",
                pin: this.inputPin?.value ?? "",
                rol,
                cajaAsignada: this.inputCaja?.value ?? "Caja 1",
            });
        });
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