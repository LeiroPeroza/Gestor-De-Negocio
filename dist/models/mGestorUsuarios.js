import { mAdmin } from "./mAdmin.js";
import { mCajero } from "./mCajero.js";
const KEY_USUARIOS = "bodega_usuarios";
const KEY_SESION = "bodega_sesion_usuario_id";
export class mGestorUsuarios {
    _listaUsuarios = [];
    _usuarioActual = null;
    constructor() {
        this.cargarDeStorage();
    }
    get listaUsuarios() {
        return this._listaUsuarios;
    }
    get usuarioActual() {
        return this._usuarioActual;
    }
    requiereConfiguracionInicial() {
        return this._listaUsuarios.length === 0;
    }
    configurarAdminInicial(datos) {
        if (!this.requiereConfiguracionInicial()) {
            return {
                ok: false,
                mensaje: "El sistema ya cuenta con un administrador configurado.",
            };
        }
        const nombre = datos.nombre.trim();
        const usuario = datos.usuario.trim().toLowerCase();
        const pin = datos.pin.trim();
        if (!nombre) {
            return { ok: false, mensaje: "Ingresa tu nombre para continuar." };
        }
        if (!usuario || /\s/.test(usuario)) {
            return {
                ok: false,
                mensaje: "El usuario no puede estar vacío ni contener espacios.",
            };
        }
        if (pin.length < 4) {
            return {
                ok: false,
                mensaje: "El PIN debe tener al menos 4 caracteres.",
            };
        }
        const adminInicial = new mAdmin({
            id: `USR-${Date.now()}`,
            nombre,
            usuario,
            pin,
        });
        this._listaUsuarios = [adminInicial];
        this._usuarioActual = adminInicial;
        this.guardarEnStorage();
        localStorage.setItem(KEY_SESION, adminInicial.id);
        return {
            ok: true,
            mensaje: `Administrador "${adminInicial.nombre}" configurado. Bienvenido.`,
            usuario: adminInicial,
        };
    }
    iniciarSesion(usuarioInput, pinInput) {
        const usuarioNorm = usuarioInput.trim().toLowerCase();
        const pinNorm = pinInput.trim();
        if (!usuarioNorm || !pinNorm) {
            return {
                ok: false,
                mensaje: "Ingresa tu nombre de usuario y PIN para acceder.",
            };
        }
        const encontrado = this._listaUsuarios.find((u) => u.usuario === usuarioNorm);
        if (!encontrado || !encontrado.validarPin(pinNorm)) {
            return {
                ok: false,
                mensaje: "Usuario o PIN incorrectos. Verifica tus credenciales.",
            };
        }
        this._usuarioActual = encontrado;
        localStorage.setItem(KEY_SESION, encontrado.id);
        return {
            ok: true,
            mensaje: `Sesión iniciada como ${encontrado.nombre} (${encontrado.etiquetaRol()}).`,
            usuario: encontrado,
        };
    }
    cerrarSesion() {
        this._usuarioActual = null;
        localStorage.removeItem(KEY_SESION);
    }
    cambiarPinActual(pinActual, pinNuevo) {
        if (!this._usuarioActual) {
            return { ok: false, mensaje: "No hay una sesión activa." };
        }
        if (!this._usuarioActual.validarPin(pinActual)) {
            return { ok: false, mensaje: "El PIN actual ingresado es incorrecto." };
        }
        const nuevoLimpio = pinNuevo.trim();
        if (nuevoLimpio.length < 4) {
            return {
                ok: false,
                mensaje: "El nuevo PIN debe tener al menos 4 caracteres.",
            };
        }
        this._usuarioActual.pin = nuevoLimpio;
        this.guardarEnStorage();
        return {
            ok: true,
            mensaje: "Tu PIN de acceso fue actualizado correctamente.",
        };
    }
    crearUsuario(datos) {
        const nombre = datos.nombre.trim();
        const usuario = datos.usuario.trim().toLowerCase();
        const pin = datos.pin.trim();
        if (!nombre) {
            return { ok: false, mensaje: "Ingresa el nombre completo del operador." };
        }
        if (!usuario || /\s/.test(usuario)) {
            return {
                ok: false,
                mensaje: "El usuario no puede estar vacío ni contener espacios.",
            };
        }
        if (pin.length < 4) {
            return {
                ok: false,
                mensaje: "El PIN debe tener al menos 4 caracteres.",
            };
        }
        const duplicado = this._listaUsuarios.some((u) => u.usuario === usuario);
        if (duplicado) {
            return {
                ok: false,
                mensaje: `Ya existe un operador con el usuario "${usuario}".`,
            };
        }
        const id = `USR-${Date.now()}`;
        const nuevo = datos.rol === "admin"
            ? new mAdmin({ id, nombre, usuario, pin })
            : new mCajero({
                id,
                nombre,
                usuario,
                pin,
                cajaAsignada: datos.cajaAsignada || "Caja 1",
            });
        this._listaUsuarios.push(nuevo);
        this.guardarEnStorage();
        return {
            ok: true,
            mensaje: `Usuario "${nuevo.nombre}" (${nuevo.etiquetaRol()}) creado correctamente.`,
        };
    }
    eliminarUsuario(id) {
        if (this._usuarioActual?.id === id) {
            return {
                ok: false,
                mensaje: "No puedes eliminar el usuario con el que tienes sesión abierta.",
            };
        }
        const objetivo = this._listaUsuarios.find((u) => u.id === id);
        if (!objetivo) {
            return { ok: false, mensaje: "No se encontró el usuario seleccionado." };
        }
        if (objetivo.rol() === "admin") {
            const totalAdmins = this._listaUsuarios.filter((u) => u.rol() === "admin").length;
            if (totalAdmins <= 1) {
                return {
                    ok: false,
                    mensaje: "Debe existir al menos un Administrador activo en el sistema.",
                };
            }
        }
        this._listaUsuarios = this._listaUsuarios.filter((u) => u.id !== id);
        this.guardarEnStorage();
        return {
            ok: true,
            mensaje: `Usuario "${objetivo.nombre}" eliminado.`,
        };
    }
    buscarPorId(id) {
        return this._listaUsuarios.find((u) => u.id === id);
    }
    guardarEnStorage() {
        const planos = this._listaUsuarios.map((u) => u.toJSON());
        localStorage.setItem(KEY_USUARIOS, JSON.stringify(planos));
    }
    cargarDeStorage() {
        try {
            const datos = localStorage.getItem(KEY_USUARIOS);
            if (datos) {
                const planos = JSON.parse(datos);
                if (Array.isArray(planos)) {
                    this._listaUsuarios = planos.map((u) => u.rol === "admin"
                        ? new mAdmin({
                            id: u.id,
                            nombre: u.nombre,
                            usuario: u.usuario,
                            pin: u.pin,
                            activo: u.activo,
                        })
                        : new mCajero({
                            id: u.id,
                            nombre: u.nombre,
                            usuario: u.usuario,
                            pin: u.pin,
                            activo: u.activo,
                            cajaAsignada: u.cajaAsignada,
                        }));
                }
            }
        }
        catch {
            this._listaUsuarios = [];
        }
        const idSesion = localStorage.getItem(KEY_SESION);
        if (idSesion) {
            this._usuarioActual =
                this._listaUsuarios.find((u) => u.id === idSesion && u.activo) ?? null;
        }
    }
}
