import {
  iCredencialesLogin,
  iDatosConfigInicial,
  iDatosNuevoUsuario,
  iUsuario,
} from "../interfaces/iUsuario.js";
import { iPerfilNube } from "../interfaces/iRepositorio.js";
import { mAdmin } from "../models/mAdmin.js";
import { mCajero } from "../models/mCajero.js";
import { mGestorUsuarios } from "../models/mGestorUsuarios.js";
import { mUsuario } from "../models/mUsuario.js";
import { rSupabase } from "../repositories/rSupabase.js";
import { vAuth } from "../views/vAuth.js";
import { vUsuario } from "../views/vUsuario.js";

interface iCallbacksUsuario {
  alCambiarSesion: (usuario: mUsuario | null) => void;
  alNotificar: (mensaje: string) => void;
  alSolicitarConfirmacion: (
    titulo: string,
    mensaje: string,
    alConfirmar: () => void,
    textoBoton?: string
  ) => void;
}

export class cUsuario {
  private gestor: mGestorUsuarios;
  private vista: iUsuario & Partial<vUsuario>;
  private vistaAuth: vAuth | null;
  private repoNube: rSupabase | null;
  private callbacks: iCallbacksUsuario;
  private usuarioNubeActual: mUsuario | null = null;

  constructor(
    gestor: mGestorUsuarios,
    vista: iUsuario & Partial<vUsuario>,
    callbacks: iCallbacksUsuario,
    vistaAuth: vAuth | null = null,
    repoNube: rSupabase | null = null
  ) {
    this.gestor = gestor;
    this.vista = vista;
    this.vistaAuth = vistaAuth;
    this.repoNube = repoNube;
    this.callbacks = callbacks;

    this.vista.onLogin((credenciales) => this.manejarLogin(credenciales));
    this.vista.onConfigurarAdminInicial((datos) =>
      this.manejarConfiguracionInicial(datos)
    );
    this.vista.onLogout(() => {
      void this.manejarLogout();
    });
    this.vista.onCrearUsuario((datos) => {
      void this.manejarCrearUsuario(datos);
    });
    this.vista.onCambiarMiPin((pinActual, pinNuevo) => {
      void this.manejarCambioPin(pinActual, pinNuevo);
    });
    this.vista.onSolicitarEliminarUsuario((id) =>
      this.solicitarEliminarUsuario(id)
    );

    if (this.vista.onSolicitarEliminarInvitacion) {
      this.vista.onSolicitarEliminarInvitacion((id) => {
        void this.manejarCancelarInvitacion(id);
      });
    }

    if (this.vistaAuth && this.repoNube) {
      this.registrarEventosAuthNube();
    }
  }

  private convertirPerfilAModelo(perfil: iPerfilNube): mUsuario {
    if (perfil.rol === "ADMIN") {
      return new mAdmin({
        id: perfil.id,
        nombre: perfil.nombre,
        usuario: perfil.correo,
        pin: "",
        activo: perfil.activo,
      });
    }
    return new mCajero({
      id: perfil.id,
      nombre: perfil.nombre,
      usuario: perfil.correo,
      pin: "",
      activo: perfil.activo,
      cajaAsignada: perfil.cajaAsignada,
    });
  }

  private registrarEventosAuthNube(): void {
    const auth = this.vistaAuth;
    const repo = this.repoNube;
    if (!auth || !repo) return;

    auth.onLoginNube((datos) => {
      void (async () => {
        auth.limpiarMensajes();
        auth.establecerCargandoLogin(true);
        const res = await repo.iniciarSesionCorreo(
          datos.correo,
          datos.password
        );
        auth.establecerCargandoLogin(false);

        if (!res.ok) {
          auth.mostrarError(res.mensaje);
          return;
        }

        if (res.requiereOnboarding || !res.perfil) {
          auth.mostrarCompletarNegocio(datos.correo);
          return;
        }

        await this.activarSesionNube(res.perfil, res.mensaje);
      })();
    });

    auth.onRegistroNube((datos) => {
      void (async () => {
        auth.limpiarMensajes();
        auth.establecerCargandoRegistro(true);
        const res = await repo.registrarCuentaNegocio(
          datos.nombre,
          datos.nombreNegocio,
          datos.correo,
          datos.password
        );
        auth.establecerCargandoRegistro(false);

        if (!res.ok) {
          auth.mostrarError(res.mensaje);
          return;
        }

        if (res.pendienteConfirmacion) {
          auth.mostrarEstado(res.mensaje);
          return;
        }

        if (res.requiereOnboarding || !res.perfil) {
          auth.mostrarCompletarNegocio(datos.correo);
          return;
        }

        await this.activarSesionNube(res.perfil, res.mensaje);
      })();
    });

    auth.onCompletarNegocio((datos) => {
      void (async () => {
        auth.limpiarErrorCompletar();
        auth.establecerCargandoCompletar(true);
        const res = await repo.completarOnboarding(
          datos.nombreNegocio,
          datos.nombre
        );
        auth.establecerCargandoCompletar(false);

        if (!res.ok || !res.perfil) {
          auth.mostrarErrorCompletar(res.mensaje);
          return;
        }

        await this.activarSesionNube(res.perfil, res.mensaje);
      })();
    });

    auth.onSalirDesdeCompletar(() => {
      void this.manejarLogout();
    });
  }

  private async activarSesionNube(
    perfil: iPerfilNube,
    mensajeBienvenida?: string
  ): Promise<void> {
    const modelo = this.convertirPerfilAModelo(perfil);
    this.usuarioNubeActual = modelo;
    this.vista.configurarModoNube?.(true);
    this.vistaAuth?.ocultarTodo();
    this.vista.actualizarBarraSesion(modelo);
    this.callbacks.alCambiarSesion(modelo);

    if (modelo.puedeGestionarUsuarios()) {
      await this.refrescarEquipoNube();
    }

    if (mensajeBienvenida) {
      this.callbacks.alNotificar(mensajeBienvenida);
    }
  }

  private async refrescarEquipoNube(): Promise<void> {
    if (!this.repoNube || !this.usuarioNubeActual) return;
    const { perfiles, invitaciones } = await this.repoNube.listarEquipo();
    this.vista.renderizarEquipoNube?.(
      perfiles,
      invitaciones,
      this.usuarioNubeActual.id
    );
  }

  iniciar(): void {
    if (this.repoNube && this.vistaAuth) {
      this.vista.configurarModoNube?.(true);
      void this.iniciarSesionNube();
      return;
    }

    this.vista.configurarModoNube?.(false);

    if (this.gestor.requiereConfiguracionInicial()) {
      this.vista.actualizarBarraSesion(null);
      this.vista.mostrarConfiguracionInicial();
      this.callbacks.alCambiarSesion(null);
      return;
    }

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

  private async iniciarSesionNube(): Promise<void> {
    const repo = this.repoNube;
    const auth = this.vistaAuth;
    if (!repo || !auth) return;

    const estado = await repo.obtenerSesionYPerfil();

    if (!estado.autenticado) {
      this.vista.actualizarBarraSesion(null);
      auth.mostrarAuthNube("login");
      this.callbacks.alCambiarSesion(null);
      return;
    }

    if (!estado.perfil) {
      this.vista.actualizarBarraSesion(null);
      auth.mostrarCompletarNegocio(estado.correo);
      this.callbacks.alCambiarSesion(null);
      return;
    }

    await this.activarSesionNube(estado.perfil);
  }

  private manejarConfiguracionInicial(datos: iDatosConfigInicial): void {
    this.vista.limpiarErrorSetup();
    const resultado = this.gestor.configurarAdminInicial(datos);

    if (!resultado.ok || !resultado.usuario) {
      this.vista.mostrarErrorSetup(resultado.mensaje);
      return;
    }

    this.vista.limpiarFormularioSetup();
    this.vista.ocultarLogin();
    this.vista.actualizarBarraSesion(resultado.usuario);
    this.vista.renderizarUsuarios(this.gestor.listaUsuarios, resultado.usuario);
    this.callbacks.alCambiarSesion(resultado.usuario);
    this.callbacks.alNotificar(resultado.mensaje);
  }

  private manejarLogin(credenciales: iCredencialesLogin): void {
    this.vista.limpiarErrorLogin();
    const resultado = this.gestor.iniciarSesion(
      credenciales.usuario,
      credenciales.pin
    );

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

  private async manejarLogout(): Promise<void> {
    if (this.repoNube && this.vistaAuth) {
      await this.repoNube.cerrarSesion();
      this.usuarioNubeActual = null;
      this.vista.actualizarBarraSesion(null);
      this.vistaAuth.mostrarAuthNube("login");
      this.callbacks.alCambiarSesion(null);
      return;
    }

    this.gestor.cerrarSesion();
    this.vista.actualizarBarraSesion(null);
    this.vista.limpiarFormularioLogin();
    this.vista.mostrarLogin();
    this.callbacks.alCambiarSesion(null);
  }

  private async manejarCambioPin(
    pinActual: string,
    pinNuevo: string
  ): Promise<void> {
    this.vista.limpiarErrorCambioPin();

    if (this.repoNube) {
      const res = await this.repoNube.actualizarPassword(pinNuevo);
      if (!res.ok) {
        this.vista.mostrarErrorCambioPin(res.mensaje);
        return;
      }
      this.vista.limpiarFormularioCambioPin();
      this.callbacks.alNotificar(res.mensaje);
      return;
    }

    const resultado = this.gestor.cambiarPinActual(pinActual, pinNuevo);

    if (!resultado.ok) {
      this.vista.mostrarErrorCambioPin(resultado.mensaje);
      return;
    }

    this.vista.limpiarFormularioCambioPin();
    this.callbacks.alNotificar(resultado.mensaje);
  }

  private async manejarCrearUsuario(datos: iDatosNuevoUsuario): Promise<void> {
    this.vista.limpiarErrorUsuario();

    if (this.repoNube) {
      const actualNube = this.usuarioNubeActual;
      if (!actualNube || !actualNube.puedeGestionarUsuarios()) {
        this.vista.mostrarErrorUsuario(
          "No tienes permisos de Administrador para invitar operadores."
        );
        return;
      }

      const res = await this.repoNube.invitarOperador({
        nombre: datos.nombre,
        correo: datos.usuario,
        rol: datos.rol === "admin" ? "ADMIN" : "OPERADOR",
        cajaAsignada: datos.cajaAsignada,
      });
      if (!res.ok) {
        this.vista.mostrarErrorUsuario(res.mensaje);
        return;
      }

      this.vista.limpiarFormularioUsuario();
      await this.refrescarEquipoNube();
      this.callbacks.alNotificar(res.mensaje);
      return;
    }

    const actual = this.gestor.usuarioActual;

    if (!actual || !actual.puedeGestionarUsuarios()) {
      this.vista.mostrarErrorUsuario(
        "No tienes permisos de Administrador para crear operadores."
      );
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

  private async manejarCancelarInvitacion(id: string): Promise<void> {
    if (!this.repoNube) return;
    const res = await this.repoNube.eliminarInvitacion(id);
    await this.refrescarEquipoNube();
    this.callbacks.alNotificar(res.mensaje);
  }

  private solicitarEliminarUsuario(id: string): void {
    if (this.repoNube) {
      const actualNube = this.usuarioNubeActual;
      if (!actualNube || !actualNube.puedeGestionarUsuarios()) return;

      this.callbacks.alSolicitarConfirmacion(
        "Desactivar operador",
        "El operador perderá el acceso inmediatamente, pero su historial de transacciones se conservará por auditoría. ¿Deseas continuar?",
        () => {
          void (async () => {
            const res = await this.repoNube?.desactivarOperador(id);
            await this.refrescarEquipoNube();
            if (res) this.callbacks.alNotificar(res.mensaje);
          })();
        },
        "Desactivar"
      );
      return;
    }

    const actual = this.gestor.usuarioActual;
    if (!actual || !actual.puedeGestionarUsuarios()) return;

    const objetivo = this.gestor.buscarPorId(id);
    if (!objetivo) return;

    this.callbacks.alSolicitarConfirmacion(
      "Eliminar operador",
      `¿Seguro que deseas eliminar al usuario "${objetivo.nombre}" (${objetivo.etiquetaRol()})? Ya no podrá iniciar sesión.`,
      () => {
        const resultado = this.gestor.eliminarUsuario(id);
        const sesionVigente = this.gestor.usuarioActual;
        if (sesionVigente) {
          this.vista.renderizarUsuarios(
            this.gestor.listaUsuarios,
            sesionVigente
          );
        }
        this.callbacks.alNotificar(resultado.mensaje);
      },
      "Eliminar usuario"
    );
  }
}
