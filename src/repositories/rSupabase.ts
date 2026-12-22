import { SupabaseClient } from "@supabase/supabase-js";
import { iProductoSerializado } from "../interfaces/iProducto.js";
import {
  iDatosNegocio,
  iInvitacionOperador,
  iPerfilNube,
  iRepositorio,
  iResultadoOperacion,
} from "../interfaces/iRepositorio.js";
import {
  iDatosEncabezadoTicket,
  iItemCarrito,
  iTransaccionSerializada,
  TipoTransaccion,
} from "../interfaces/iTransaccion.js";
import { iOperacionCola, sColaOffline } from "../services/sColaOffline.js";
import { obtenerFechaLocalHoy } from "../utils/formato.js";

const KEY_CACHE_NUBE = "bodega_cache_nube_v1";
const KEY_LOCAL_PRODUCTOS = "bodega_datos";
const KEY_LOCAL_HISTORIAL = "historialTransacciones";
const KEY_LOCAL_TASA = "bodega_ultima_tasa";

interface iFilaPerfil {
  id: string;
  empresa_id: string;
  nombre: string;
  correo: string;
  rol: "ADMIN" | "OPERADOR";
  caja_asignada: string;
  activo: boolean;
}

interface iFilaProducto {
  id: string;
  codigo: string;
  nombre: string;
  tipo: "unidad" | "peso";
  cantidad: number | string;
  precio_compra_usd: number | string;
  precio_venta_usd: number | string;
  es_exento_iva: boolean;
  peso_minimo_kg: number | string;
}

interface iFilaTransaccion {
  id: string;
  ticket: string;
  fecha: string;
  contraparte: string;
  operador_nombre: string;
  tipo: TipoTransaccion;
  subtotal_usd: number | string;
  iva_usd: number | string;
  ganancia_usd: number | string;
  total_ventas_usd: number | string;
  total_compras_usd: number | string;
  total_movimiento_usd: number | string;
  detalle: string[];
}

export class rSupabase implements iRepositorio {
  readonly modo = "nube" as const;
  private cliente: SupabaseClient;
  private cola: sColaOffline;
  private perfilActual: iPerfilNube | null = null;

  constructor(cliente: SupabaseClient, cola: sColaOffline = new sColaOffline()) {
    this.cliente = cliente;
    this.cola = cola;
  }

  get perfil(): iPerfilNube | null {
    return this.perfilActual;
  }

  contarPendientes(): number {
    return this.cola.contar();
  }

  private mapearPerfil(fila: iFilaPerfil, empresaNombre: string): iPerfilNube {
    return {
      id: fila.id,
      empresaId: fila.empresa_id,
      empresaNombre: empresaNombre || "Mi Negocio",
      nombre: fila.nombre,
      correo: fila.correo,
      rol: fila.rol,
      cajaAsignada: fila.caja_asignada || "Caja 1",
      activo: Boolean(fila.activo),
    };
  }

  private esErrorDeRed(err: unknown): boolean {
    if (!navigator.onLine) return true;
    const msg =
      err instanceof Error
        ? err.message
        : typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : String(err);
    return /failed to fetch|network|fetch|offline|timeout|load failed/i.test(msg);
  }

  private guardarCache(datos: iDatosNegocio): void {
    try {
      localStorage.setItem(KEY_CACHE_NUBE, JSON.stringify(datos));
    } catch {
      // Ignorar si la cuota de almacenamiento está llena
    }
  }

  private leerCache(): iDatosNegocio {
    try {
      const raw = localStorage.getItem(KEY_CACHE_NUBE);
      if (raw) {
        const parsed = JSON.parse(raw) as iDatosNegocio;
        return { ...parsed, desdeCache: true };
      }
    } catch {
      // Sin caché previa
    }
    return {
      productos: [],
      transacciones: [],
      tasaBCV: 0,
      tieneTasaBCV: false,
      desdeCache: true,
    };
  }

  // ---- AUTENTICACIÓN Y ONBOARDING ----

  async obtenerSesionYPerfil(): Promise<{
    autenticado: boolean;
    correo: string | null;
    perfil: iPerfilNube | null;
    error?: string;
  }> {
    const {
      data: { session },
      error: sessionErr,
    } = await this.cliente.auth.getSession();

    if (sessionErr) {
      return {
        autenticado: false,
        correo: null,
        perfil: null,
        error: sessionErr.message,
      };
    }

    if (!session?.user) {
      this.perfilActual = null;
      return { autenticado: false, correo: null, perfil: null };
    }

    const uid = session.user.id;
    const correo = session.user.email ?? null;

    const { data: filaPerfil, error: perfilErr } = await this.cliente
      .from("perfiles_usuario")
      .select("id, empresa_id, nombre, correo, rol, caja_asignada, activo")
      .eq("id", uid)
      .maybeSingle();

    if (perfilErr) {
      return {
        autenticado: true,
        correo,
        perfil: null,
        error: perfilErr.message,
      };
    }

    if (filaPerfil) {
      const { data: emp } = await this.cliente
        .from("empresas")
        .select("nombre")
        .eq("id", filaPerfil.empresa_id)
        .maybeSingle();

      this.perfilActual = this.mapearPerfil(
        filaPerfil as iFilaPerfil,
        emp?.nombre ?? "Mi Negocio"
      );
      return { autenticado: true, correo, perfil: this.perfilActual };
    }

    // Intentar vincular una invitación pendiente si existe para este correo
    const { data: vinculado } = await this.cliente.rpc(
      "vincular_invitacion_pendiente"
    );

    if (vinculado && typeof vinculado === "object" && "perfil" in vinculado) {
      const res = vinculado as { perfil: iFilaPerfil; empresa_nombre: string };
      this.perfilActual = this.mapearPerfil(res.perfil, res.empresa_nombre);
      return { autenticado: true, correo, perfil: this.perfilActual };
    }

    // Usuario autenticado y confirmado, pero aún sin negocio ni perfil
    this.perfilActual = null;
    return { autenticado: true, correo, perfil: null };
  }

  async iniciarSesionCorreo(
    correo: string,
    password: string
  ): Promise<{
    ok: boolean;
    mensaje: string;
    perfil: iPerfilNube | null;
    requiereOnboarding?: boolean;
  }> {
    const email = correo.trim().toLowerCase();
    if (!email || !password) {
      return {
        ok: false,
        mensaje: "Ingresa tu correo electrónico y contraseña.",
        perfil: null,
      };
    }

    const { error } = await this.cliente.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        ok: false,
        mensaje: /email not confirmed/i.test(error.message)
          ? "Debes confirmar tu correo electrónico antes de iniciar sesión."
          : "Correo o contraseña incorrectos.",
        perfil: null,
      };
    }

    const estado = await this.obtenerSesionYPerfil();
    if (estado.error) {
      return { ok: false, mensaje: estado.error, perfil: null };
    }

    if (!estado.perfil) {
      return {
        ok: true,
        mensaje: "Completa los datos de tu negocio para activar tu cuenta.",
        perfil: null,
        requiereOnboarding: true,
      };
    }

    return {
      ok: true,
      mensaje: `Sesión iniciada como ${estado.perfil.nombre}.`,
      perfil: estado.perfil,
    };
  }

  async registrarCuentaNegocio(
    nombreUsuario: string,
    nombreNegocio: string,
    correo: string,
    password: string
  ): Promise<{
    ok: boolean;
    mensaje: string;
    perfil: iPerfilNube | null;
    pendienteConfirmacion?: boolean;
    requiereOnboarding?: boolean;
  }> {
    const email = correo.trim().toLowerCase();
    const nombre = nombreUsuario.trim();
    const negocio = nombreNegocio.trim();

    if (nombre.length < 2) {
      return {
        ok: false,
        mensaje: "Ingresa tu nombre (mínimo 2 caracteres).",
        perfil: null,
      };
    }

    if (negocio.length < 2) {
      return {
        ok: false,
        mensaje: "Ingresa el nombre de tu negocio (mínimo 2 caracteres).",
        perfil: null,
      };
    }

    if (!email || !email.includes("@")) {
      return {
        ok: false,
        mensaje: "Ingresa un correo electrónico válido.",
        perfil: null,
      };
    }

    if (password.length < 6) {
      return {
        ok: false,
        mensaje: "La contraseña debe tener al menos 6 caracteres.",
        perfil: null,
      };
    }

    const { data, error } = await this.cliente.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: new URL("./", window.location.href).href,
        data: {
          nombre,
          nombre_negocio: negocio,
        },
      },
    });

    if (error) {
      return {
        ok: false,
        mensaje: error.message.includes("already registered")
          ? "Este correo ya está registrado. Inicia sesión en la otra pestaña."
          : `No se pudo crear la cuenta: ${error.message}`,
        perfil: null,
      };
    }

    if (!data.session) {
      return {
        ok: true,
        mensaje:
          "Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.",
        perfil: null,
        pendienteConfirmacion: true,
      };
    }

    const onboarding = await this.completarOnboarding(negocio, nombre);
    if (!onboarding.ok || !onboarding.perfil) {
      return {
        ok: true,
        mensaje: onboarding.mensaje,
        perfil: null,
        requiereOnboarding: true,
      };
    }

    return {
      ok: true,
      mensaje: onboarding.mensaje,
      perfil: onboarding.perfil,
    };
  }

  async completarOnboarding(
    nombreNegocio: string,
    nombreUsuario: string
  ): Promise<{
    ok: boolean;
    mensaje: string;
    perfil: iPerfilNube | null;
  }> {
    const { data, error } = await this.cliente.rpc(
      "completar_onboarding_negocio",
      {
        p_nombre_empresa: nombreNegocio.trim(),
        p_nombre_usuario: nombreUsuario.trim(),
      }
    );

    if (error || !data || typeof data !== "object" || !("perfil" in data)) {
      return {
        ok: false,
        mensaje:
          error?.message || "No se pudo completar el registro del negocio.",
        perfil: null,
      };
    }

    const res = data as { perfil: iFilaPerfil; empresa_nombre: string };
    this.perfilActual = this.mapearPerfil(res.perfil, res.empresa_nombre);
    return {
      ok: true,
      mensaje: `Negocio "${this.perfilActual.empresaNombre}" configurado correctamente.`,
      perfil: this.perfilActual,
    };
  }

  async cerrarSesion(): Promise<void> {
    this.perfilActual = null;
    await this.cliente.auth.signOut();
  }

  async actualizarPassword(passwordNueva: string): Promise<iResultadoOperacion> {
    if (passwordNueva.trim().length < 6) {
      return {
        ok: false,
        mensaje: "La nueva contraseña debe tener al menos 6 caracteres.",
      };
    }

    const { error } = await this.cliente.auth.updateUser({
      password: passwordNueva.trim(),
    });

    if (error) {
      return {
        ok: false,
        mensaje: `No se pudo actualizar la contraseña: ${error.message}`,
      };
    }

    return {
      ok: true,
      mensaje: "Tu contraseña fue actualizada correctamente.",
    };
  }

  // ---- GESTIÓN DE EQUIPO (SOLO ADMIN) ----

  async listarEquipo(): Promise<{
    perfiles: iPerfilNube[];
    invitaciones: iInvitacionOperador[];
  }> {
    if (!this.perfilActual) {
      return { perfiles: [], invitaciones: [] };
    }

    const { data: filasPerfiles } = await this.cliente
      .from("perfiles_usuario")
      .select("id, empresa_id, nombre, correo, rol, caja_asignada, activo")
      .eq("empresa_id", this.perfilActual.empresaId)
      .order("creado_en", { ascending: true });

    const { data: filasInv } = await this.cliente
      .from("invitaciones_operadores")
      .select("id, correo, nombre, rol, caja_asignada, aceptada")
      .eq("empresa_id", this.perfilActual.empresaId)
      .eq("aceptada", false)
      .order("creado_en", { ascending: true });

    const empresaNombre = this.perfilActual.empresaNombre;
    return {
      perfiles: ((filasPerfiles ?? []) as iFilaPerfil[]).map((f) =>
        this.mapearPerfil(f, empresaNombre)
      ),
      invitaciones: (
        (filasInv ?? []) as Array<{
          id: string;
          correo: string;
          nombre: string;
          rol: "ADMIN" | "OPERADOR";
          caja_asignada: string;
          aceptada: boolean;
        }>
      ).map((inv) => ({
        id: inv.id,
        correo: inv.correo,
        nombre: inv.nombre,
        rol: inv.rol,
        cajaAsignada: inv.caja_asignada || "Caja 1",
        aceptada: Boolean(inv.aceptada),
      })),
    };
  }

  async invitarOperador(datos: {
    nombre: string;
    correo: string;
    rol: "ADMIN" | "OPERADOR";
    cajaAsignada: string;
  }): Promise<iResultadoOperacion> {
    if (!this.perfilActual || this.perfilActual.rol !== "ADMIN") {
      return {
        ok: false,
        mensaje: "Solo un administrador puede invitar operadores.",
      };
    }

    const correo = datos.correo.trim().toLowerCase();
    const nombre = datos.nombre.trim();

    if (nombre.length < 2 || !correo.includes("@")) {
      return {
        ok: false,
        mensaje: "Ingresa un nombre y correo electrónico válidos.",
      };
    }

    const { error } = await this.cliente
      .from("invitaciones_operadores")
      .insert({
        empresa_id: this.perfilActual.empresaId,
        correo,
        nombre,
        rol: datos.rol,
        caja_asignada: datos.cajaAsignada.trim() || "Caja 1",
        creado_por: this.perfilActual.id,
      });

    if (error) {
      return {
        ok: false,
        mensaje: error.message.includes("duplicate")
          ? `Ya existe una invitación pendiente para ${correo}.`
          : `No se pudo crear la invitación: ${error.message}`,
      };
    }

    return {
      ok: true,
      mensaje: `Invitación registrada para ${correo}. Cuando se registre e inicie sesión, quedará vinculado automáticamente.`,
    };
  }

  async desactivarOperador(objetivoId: string): Promise<iResultadoOperacion> {
    const { error } = await this.cliente.rpc("desactivar_operador", {
      p_objetivo_id: objetivoId,
    });

    if (error) {
      return { ok: false, mensaje: error.message };
    }

    return { ok: true, mensaje: "Operador desactivado correctamente." };
  }

  async eliminarInvitacion(invitacionId: string): Promise<iResultadoOperacion> {
    const { error } = await this.cliente
      .from("invitaciones_operadores")
      .delete()
      .eq("id", invitacionId);

    if (error) {
      return { ok: false, mensaje: error.message };
    }

    return { ok: true, mensaje: "Invitación eliminada." };
  }

  // ---- DATOS DE NEGOCIO (iRepositorio) ----

  async cargarDatosNegocio(): Promise<iDatosNegocio> {
    if (!this.perfilActual) {
      return this.leerCache();
    }

    if (!navigator.onLine) {
      return this.leerCache();
    }

    try {
      const [empRes, prodRes, txRes] = await Promise.all([
        this.cliente
          .from("empresas")
          .select("tasa_bcv")
          .eq("id", this.perfilActual.empresaId)
          .maybeSingle(),
        this.cliente
          .from("productos")
          .select(
            "id, codigo, nombre, tipo, cantidad, precio_compra_usd, precio_venta_usd, es_exento_iva, peso_minimo_kg"
          )
          .eq("empresa_id", this.perfilActual.empresaId)
          .eq("activo", true)
          .order("nombre", { ascending: true }),
        this.cliente
          .from("transacciones")
          .select(
            "id, ticket, fecha, contraparte, operador_nombre, tipo, subtotal_usd, iva_usd, ganancia_usd, total_ventas_usd, total_compras_usd, total_movimiento_usd, detalle"
          )
          .eq("empresa_id", this.perfilActual.empresaId)
          .eq("estado", "ACTIVA")
          .order("numero_secuencial", { ascending: true }),
      ]);

      if (empRes.error || prodRes.error || txRes.error) {
        throw empRes.error || prodRes.error || txRes.error;
      }

      const tasa = Number(empRes.data?.tasa_bcv ?? 0);
      const productos: iProductoSerializado[] = (
        (prodRes.data ?? []) as iFilaProducto[]
      ).map((p) => ({
        codigo: p.codigo,
        nombre: p.nombre,
        tipo: p.tipo,
        cantidad: Number(p.cantidad),
        precioCompraUSD: Number(p.precio_compra_usd),
        precioVentaUSD: Number(p.precio_venta_usd),
        esExentoIVA: Boolean(p.es_exento_iva),
        pesoMinimoKg: Number(p.peso_minimo_kg ?? 0.05),
      }));

      const transacciones: iTransaccionSerializada[] = (
        (txRes.data ?? []) as iFilaTransaccion[]
      ).map((tx) => ({
        ticket: tx.ticket,
        fecha: tx.fecha,
        contraparte: tx.contraparte,
        usuario: tx.operador_nombre,
        tipo: tx.tipo,
        subtotalUSD: Number(tx.subtotal_usd),
        ivaUSD: Number(tx.iva_usd),
        gananciaUSD: Number(tx.ganancia_usd),
        totalVentasUSD: Number(tx.total_ventas_usd),
        totalComprasUSD: Number(tx.total_compras_usd),
        totalMovimientoUSD: Number(tx.total_movimiento_usd),
        detalle: Array.isArray(tx.detalle) ? tx.detalle : [],
      }));

      const datos: iDatosNegocio = {
        productos,
        transacciones,
        tasaBCV: tasa > 0 ? tasa : 0,
        tieneTasaBCV: tasa > 0,
        desdeCache: false,
      };
      this.guardarCache(datos);
      return datos;
    } catch {
      return this.leerCache();
    }
  }

  private async ejecutarGuardarProducto(
    producto: iProductoSerializado,
    esEdicion: boolean
  ): Promise<iResultadoOperacion> {
    if (!this.perfilActual) {
      return { ok: false, mensaje: "No hay sesión activa en la nube." };
    }

    const empresaId = this.perfilActual.empresaId;
    const uid = this.perfilActual.id;

    const { data: previo } = await this.cliente
      .from("productos")
      .select("id, cantidad")
      .eq("empresa_id", empresaId)
      .eq("codigo", producto.codigo)
      .maybeSingle();

    const fila = {
      empresa_id: empresaId,
      codigo: producto.codigo,
      nombre: producto.nombre,
      tipo: producto.tipo,
      cantidad: producto.cantidad,
      precio_compra_usd: producto.precioCompraUSD,
      precio_venta_usd: producto.precioVentaUSD,
      es_exento_iva: producto.esExentoIVA,
      peso_minimo_kg: producto.pesoMinimoKg ?? 0.05,
      activo: true,
    };

    const { data: guardado, error } = await this.cliente
      .from("productos")
      .upsert(fila, { onConflict: "empresa_id,codigo" })
      .select("id")
      .single();

    if (error || !guardado) {
      return {
        ok: false,
        mensaje: error?.message || "No se pudo guardar el artículo en la nube.",
      };
    }

    const stockAnterior = Number(previo?.cantidad ?? 0);
    if (!previo && producto.cantidad > 0) {
      await this.cliente.from("movimientos_inventario").insert({
        empresa_id: empresaId,
        producto_id: guardado.id,
        producto_codigo: producto.codigo,
        producto_nombre: producto.nombre,
        tipo_movimiento: "ENTRADA",
        cantidad: producto.cantidad,
        stock_anterior: 0,
        stock_nuevo: producto.cantidad,
        precio_unitario_usd: producto.precioCompraUSD,
        motivo: "Stock inicial de alta de artículo",
        usuario_id: uid,
      });
    } else if (previo && stockAnterior !== producto.cantidad) {
      await this.cliente.from("movimientos_inventario").insert({
        empresa_id: empresaId,
        producto_id: guardado.id,
        producto_codigo: producto.codigo,
        producto_nombre: producto.nombre,
        tipo_movimiento: "AJUSTE",
        cantidad: producto.cantidad,
        stock_anterior: stockAnterior,
        stock_nuevo: producto.cantidad,
        precio_unitario_usd: producto.precioCompraUSD,
        motivo: "Ajuste manual desde edición de catálogo",
        usuario_id: uid,
      });
    }

    await this.cliente.from("bitacora_auditoria").insert({
      empresa_id: empresaId,
      usuario_id: uid,
      accion: esEdicion ? "EDITAR_PRODUCTO" : "CREAR_PRODUCTO",
      entidad: "productos",
      entidad_id: guardado.id,
      detalle: {
        codigo: producto.codigo,
        nombre: producto.nombre,
        stock: producto.cantidad,
      },
    });

    return {
      ok: true,
      mensaje: esEdicion
        ? `Artículo "${producto.nombre}" actualizado en la nube.`
        : `Producto "${producto.nombre}" guardado en la nube.`,
    };
  }

  async guardarProducto(
    producto: iProductoSerializado,
    esEdicion: boolean
  ): Promise<iResultadoOperacion> {
    if (!navigator.onLine) {
      this.cola.encolar("GUARDAR_PRODUCTO", { producto, esEdicion });
      return {
        ok: true,
        enColaOffline: true,
        mensaje: `Sin conexión: "${producto.nombre}" se sincronizará al volver internet.`,
      };
    }

    try {
      return await this.ejecutarGuardarProducto(producto, esEdicion);
    } catch (err) {
      if (this.esErrorDeRed(err)) {
        this.cola.encolar("GUARDAR_PRODUCTO", { producto, esEdicion });
        return {
          ok: true,
          enColaOffline: true,
          mensaje: `Sin conexión: "${producto.nombre}" quedó en cola de sincronización.`,
        };
      }
      return {
        ok: false,
        mensaje: "Error inesperado guardando el artículo en la nube.",
      };
    }
  }

  private async ejecutarEliminarProducto(
    codigo: string
  ): Promise<iResultadoOperacion> {
    if (!this.perfilActual) {
      return { ok: false, mensaje: "No hay sesión activa." };
    }

    const { data, error } = await this.cliente
      .from("productos")
      .update({ activo: false })
      .eq("empresa_id", this.perfilActual.empresaId)
      .eq("codigo", codigo)
      .select("id, nombre")
      .maybeSingle();

    if (error) {
      return { ok: false, mensaje: error.message };
    }

    if (data) {
      await this.cliente.from("bitacora_auditoria").insert({
        empresa_id: this.perfilActual.empresaId,
        usuario_id: this.perfilActual.id,
        accion: "DESACTIVAR_PRODUCTO",
        entidad: "productos",
        entidad_id: data.id,
        detalle: { codigo, nombre: data.nombre },
      });
    }

    return {
      ok: true,
      mensaje: data
        ? `Artículo "${data.nombre}" eliminado del catálogo.`
        : "Artículo eliminado.",
    };
  }

  async eliminarProducto(codigo: string): Promise<iResultadoOperacion> {
    if (!navigator.onLine) {
      this.cola.encolar("ELIMINAR_PRODUCTO", { codigo });
      return {
        ok: true,
        enColaOffline: true,
        mensaje: "Sin conexión: la eliminación se sincronizará al volver internet.",
      };
    }

    try {
      return await this.ejecutarEliminarProducto(codigo);
    } catch (err) {
      if (this.esErrorDeRed(err)) {
        this.cola.encolar("ELIMINAR_PRODUCTO", { codigo });
        return {
          ok: true,
          enColaOffline: true,
          mensaje: "Eliminación guardada en cola offline.",
        };
      }
      return { ok: false, mensaje: "No se pudo eliminar el artículo." };
    }
  }

  private async ejecutarProcesarTicket(
    encabezado: iDatosEncabezadoTicket,
    items: Array<{
      codigo: string;
      cantidad: number;
      tipoOperacion: "venta" | "compra";
    }>,
    tasaBCV: number
  ): Promise<iResultadoOperacion> {
    const { data, error } = await this.cliente.rpc(
      "procesar_transaccion_atomica",
      {
        p_fecha: encabezado.fecha || obtenerFechaLocalHoy(),
        p_contraparte: encabezado.contraparte || "Mostrador",
        p_tasa_bcv: tasaBCV > 0 ? tasaBCV : 0,
        p_items: items,
      }
    );

    if (error) {
      return { ok: false, mensaje: error.message };
    }

    const ticket =
      data && typeof data === "object" && "ticket" in data
        ? String((data as { ticket: unknown }).ticket)
        : undefined;

    return {
      ok: true,
      ticket,
      mensaje: ticket
        ? `Transacción ${ticket} procesada en la nube.`
        : "Transacción procesada en la nube.",
    };
  }

  async registrarTransaccion(
    encabezado: iDatosEncabezadoTicket,
    items: iItemCarrito[],
    tasaBCV: number
  ): Promise<iResultadoOperacion> {
    if (!navigator.onLine) {
      this.cola.encolarTicket(encabezado, items, tasaBCV);
      return {
        ok: true,
        enColaOffline: true,
        mensaje:
          "Sin conexión: el ticket quedó guardado en cola y se sincronizará al reconectar.",
      };
    }

    try {
      return await this.ejecutarProcesarTicket(
        encabezado,
        items.map((i) => ({
          codigo: i.codigo,
          cantidad: i.cantidad,
          tipoOperacion: i.tipoOperacion,
        })),
        tasaBCV
      );
    } catch (err) {
      if (this.esErrorDeRed(err)) {
        this.cola.encolarTicket(encabezado, items, tasaBCV);
        return {
          ok: true,
          enColaOffline: true,
          mensaje:
            "Sin conexión: el ticket quedó guardado en cola de sincronización.",
        };
      }
      return {
        ok: false,
        mensaje: "No se pudo procesar el ticket en la nube.",
      };
    }
  }

  async guardarTasaBCV(tasa: number): Promise<iResultadoOperacion> {
    if (Number.isNaN(tasa) || tasa <= 0) {
      return { ok: false, mensaje: "Tasa inválida." };
    }

    if (!this.perfilActual) {
      return { ok: true, mensaje: "Tasa almacenada en sesión local." };
    }

    // Solo ADMIN puede actualizar la tabla empresas según RLS
    if (this.perfilActual.rol !== "ADMIN") {
      return { ok: true, mensaje: "Tasa aplicada en esta sesión." };
    }

    if (!navigator.onLine) {
      this.cola.encolar("ACTUALIZAR_TASA", { tasa });
      return {
        ok: true,
        enColaOffline: true,
        mensaje: "Tasa guardada en cola offline.",
      };
    }

    try {
      const { error } = await this.cliente
        .from("empresas")
        .update({ tasa_bcv: tasa })
        .eq("id", this.perfilActual.empresaId);

      if (error) {
        return { ok: false, mensaje: error.message };
      }
      return { ok: true, mensaje: "Tasa BCV sincronizada en la nube." };
    } catch (err) {
      if (this.esErrorDeRed(err)) {
        this.cola.encolar("ACTUALIZAR_TASA", { tasa });
        return {
          ok: true,
          enColaOffline: true,
          mensaje: "Tasa guardada en cola offline.",
        };
      }
      return { ok: false, mensaje: "No se pudo actualizar la tasa." };
    }
  }

  async sincronizarPendientes(): Promise<{
    procesadas: number;
    pendientes: number;
  }> {
    if (!navigator.onLine || !this.perfilActual) {
      return { procesadas: 0, pendientes: this.cola.contar() };
    }

    return this.cola.procesar(async (op: iOperacionCola) => {
      if (op.tipo === "GUARDAR_PRODUCTO" && "producto" in op.payload) {
        const res = await this.ejecutarGuardarProducto(
          op.payload.producto,
          op.payload.esEdicion
        );
        return { ok: res.ok };
      }
      if (op.tipo === "ELIMINAR_PRODUCTO" && "codigo" in op.payload) {
        const res = await this.ejecutarEliminarProducto(op.payload.codigo);
        return { ok: res.ok };
      }
      if (op.tipo === "PROCESAR_TICKET" && "items" in op.payload) {
        const res = await this.ejecutarProcesarTicket(
          op.payload.encabezado,
          op.payload.items,
          op.payload.tasaBCV
        );
        return { ok: res.ok };
      }
      if (op.tipo === "ACTUALIZAR_TASA" && "tasa" in op.payload) {
        const res = await this.guardarTasaBCV(op.payload.tasa);
        return { ok: res.ok };
      }
      return { ok: true, descartar: true };
    });
  }

  async migrarDatosLocalesANube(): Promise<iResultadoOperacion> {
    if (!this.perfilActual || this.perfilActual.rol !== "ADMIN") {
      return {
        ok: false,
        mensaje: "Solo un administrador puede migrar datos locales a la nube.",
      };
    }

    if (!navigator.onLine) {
      return {
        ok: false,
        mensaje: "Necesitas conexión a internet para migrar tus datos.",
      };
    }

    let productosLocales: iProductoSerializado[] = [];
    let historialLocal: iTransaccionSerializada[] = [];

    try {
      const rawP = localStorage.getItem(KEY_LOCAL_PRODUCTOS);
      if (rawP) {
        const parsed: unknown = JSON.parse(rawP);
        if (Array.isArray(parsed)) {
          productosLocales = parsed as iProductoSerializado[];
        }
      }
    } catch {
      productosLocales = [];
    }

    try {
      const rawH = localStorage.getItem(KEY_LOCAL_HISTORIAL);
      if (rawH) {
        const parsed: unknown = JSON.parse(rawH);
        if (Array.isArray(parsed)) {
          historialLocal = parsed as iTransaccionSerializada[];
        }
      }
    } catch {
      historialLocal = [];
    }

    if (productosLocales.length === 0 && historialLocal.length === 0) {
      return {
        ok: false,
        mensaje:
          "No se encontraron productos ni transacciones previas guardadas en localStorage.",
      };
    }

    let productosMigrados = 0;
    let ticketsMigrados = 0;
    const empresaId = this.perfilActual.empresaId;
    const uid = this.perfilActual.id;

    for (const prod of productosLocales) {
      const res = await this.ejecutarGuardarProducto(
        {
          codigo: prod.codigo,
          nombre: prod.nombre,
          tipo: prod.tipo === "peso" ? "peso" : "unidad",
          cantidad: Number(prod.cantidad ?? 0),
          precioCompraUSD: Number(prod.precioCompraUSD ?? 0),
          precioVentaUSD: Number(prod.precioVentaUSD ?? 0.01),
          esExentoIVA: Boolean(prod.esExentoIVA),
          pesoMinimoKg: Number(prod.pesoMinimoKg ?? 0.05),
        },
        false
      );
      if (res.ok) productosMigrados++;
    }

    const { data: existentes } = await this.cliente
      .from("transacciones")
      .select("ticket, numero_secuencial")
      .eq("empresa_id", empresaId);

    const ticketsExistentes = new Set(
      (existentes ?? []).map((t) => String(t.ticket))
    );
    let maxSeq = (existentes ?? []).reduce(
      (acc, t) => Math.max(acc, Number(t.numero_secuencial ?? 0)),
      0
    );

    for (const tx of historialLocal) {
      if (ticketsExistentes.has(tx.ticket)) continue;
      maxSeq++;
      const { error } = await this.cliente.from("transacciones").insert({
        empresa_id: empresaId,
        numero_secuencial: maxSeq,
        ticket: tx.ticket || `Ticket #${maxSeq}`,
        fecha: tx.fecha || obtenerFechaLocalHoy(),
        contraparte: tx.contraparte || "Mostrador",
        usuario_id: uid,
        operador_nombre: tx.usuario || this.perfilActual.nombre,
        tipo: tx.tipo || "venta",
        subtotal_usd: Number(tx.subtotalUSD ?? 0),
        iva_usd: Number(tx.ivaUSD ?? 0),
        ganancia_usd: Number(tx.gananciaUSD ?? 0),
        total_ventas_usd: Number(tx.totalVentasUSD ?? 0),
        total_compras_usd: Number(tx.totalComprasUSD ?? 0),
        total_movimiento_usd: Number(tx.totalMovimientoUSD ?? 0),
        tasa_bcv_aplicada: 0,
        detalle: Array.isArray(tx.detalle) ? tx.detalle : [],
        estado: "ACTIVA",
      });
      if (!error) {
        ticketsExistentes.add(tx.ticket);
        ticketsMigrados++;
      }
    }

    const tasaRaw = localStorage.getItem(KEY_LOCAL_TASA);
    if (tasaRaw && +tasaRaw > 0) {
      await this.guardarTasaBCV(+tasaRaw);
    }

    await this.cliente.from("bitacora_auditoria").insert({
      empresa_id: empresaId,
      usuario_id: uid,
      accion: "MIGRACION_LOCAL_NUBE",
      entidad: "empresas",
      entidad_id: empresaId,
      detalle: { productosMigrados, ticketsMigrados },
    });

    return {
      ok: true,
      mensaje: `Migración completada: ${productosMigrados} artículos y ${ticketsMigrados} transacciones subidos a Supabase.`,
    };
  }
}
