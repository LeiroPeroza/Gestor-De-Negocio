import { mCompra } from "./mCompra.js";
import { mProductoPeso } from "./mProductoPeso.js";
import { mProductoUnidad } from "./mProductoUnidad.js";
import { mTransaccionMixta } from "./mTransaccionMixta.js";
import { mVenta } from "./mVenta.js";
const KEY_PRODUCTOS = "bodega_datos";
const KEY_HISTORIAL = "historialTransacciones";
const KEY_TASA_BCV = "bodega_ultima_tasa";
export class mInventario {
    _listaProductos = [];
    _carritoActual = [];
    _historialTransacciones = [];
    _tasaActualBCV = 0;
    _tieneTasaBCV = false;
    constructor() {
        this.cargarDeStorage();
    }
    get listaProductos() {
        return this._listaProductos;
    }
    get carritoActual() {
        return this._carritoActual;
    }
    get historialTransacciones() {
        return this._historialTransacciones;
    }
    set tasaActualBCV(valor) {
        const tasa = +valor;
        if (!Number.isNaN(tasa) && tasa > 0) {
            this._tasaActualBCV = tasa;
            this._tieneTasaBCV = true;
            localStorage.setItem(KEY_TASA_BCV, String(tasa));
        }
    }
    get tasaActualBCV() {
        return this._tasaActualBCV;
    }
    get tieneTasaBCV() {
        return this._tieneTasaBCV && this._tasaActualBCV > 0;
    }
    obtenerFechaLocalHoy() {
        const hoy = new Date();
        const anio = hoy.getFullYear();
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const dia = String(hoy.getDate()).padStart(2, "0");
        return `${anio}-${mes}-${dia}`;
    }
    normalizarTexto(texto) {
        return texto
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }
    agregarProducto(producto) {
        this._listaProductos.push(producto);
        this.guardarProductosEnStorage();
    }
    actualizarProducto(codigo, productoActualizado) {
        const indice = this._listaProductos.findIndex((p) => p.codigo === codigo);
        if (indice === -1) {
            return {
                ok: false,
                mensaje: "No se encontró el artículo que intentas actualizar.",
            };
        }
        this._listaProductos[indice] = productoActualizado;
        this.sincronizarCarritoConProducto(productoActualizado);
        this.guardarProductosEnStorage();
        return {
            ok: true,
            mensaje: `Artículo "${productoActualizado.nombre}" actualizado correctamente.`,
        };
    }
    eliminarProducto(codigo) {
        const enCarrito = this._carritoActual.some((item) => item.codigo === codigo);
        if (enCarrito) {
            return {
                ok: false,
                mensaje: "No puedes eliminar este artículo porque está en el ticket activo. Quítalo del ticket primero.",
            };
        }
        const indice = this._listaProductos.findIndex((p) => p.codigo === codigo);
        if (indice === -1) {
            return {
                ok: false,
                mensaje: "No se encontró el artículo seleccionado.",
            };
        }
        const [eliminado] = this._listaProductos.splice(indice, 1);
        this.guardarProductosEnStorage();
        return {
            ok: true,
            mensaje: `Artículo "${eliminado.nombre}" eliminado del catálogo.`,
        };
    }
    sincronizarCarritoConProducto(producto) {
        const carritoDepurado = [];
        for (const item of this._carritoActual) {
            if (item.codigo !== producto.codigo) {
                carritoDepurado.push(item);
                continue;
            }
            const cantidadValida = producto.validarCantidad(item.cantidad);
            const stockValido = item.tipoOperacion === "compra" || item.cantidad <= producto.cantidad;
            const precioValido = item.tipoOperacion === "venta" || producto.precioCompraUSD > 0;
            if (!cantidadValida || !stockValido || !precioValido) {
                continue;
            }
            const precioAplicado = item.tipoOperacion === "compra"
                ? producto.precioCompraUSD
                : producto.precioVentaUSD;
            const subtotalUSD = producto.calcSubtotalPorOperacionUSD(item.cantidad, item.tipoOperacion);
            const ivaUSD = producto.calcIVA(subtotalUSD);
            const gananciaUSD = producto.calcGananciaOperacionUSD(item.cantidad, item.tipoOperacion);
            carritoDepurado.push({
                ...item,
                nombre: producto.nombre,
                precioCompraUSD: producto.precioCompraUSD,
                precioUSD: precioAplicado,
                unidad: producto.unidadMedida(),
                esExentoIVA: producto.esExentoIVA,
                subtotalUSD,
                ivaUSD,
                totalUSD: +(subtotalUSD + ivaUSD).toFixed(2),
                gananciaUSD,
            });
        }
        this._carritoActual = carritoDepurado;
    }
    buscarProducto(codigo) {
        return this._listaProductos.find((p) => p.codigo === codigo);
    }
    filtrarProductos(filtros) {
        const termino = this.normalizarTexto(filtros.texto);
        return this._listaProductos.filter((prod) => {
            if (termino) {
                const nombre = this.normalizarTexto(prod.nombre);
                const codigo = this.normalizarTexto(prod.codigo);
                if (!nombre.includes(termino) && !codigo.includes(termino)) {
                    return false;
                }
            }
            if (filtros.tipo !== "todos" && prod.tipo() !== filtros.tipo) {
                return false;
            }
            if (filtros.fiscal === "exento" && !prod.esExentoIVA) {
                return false;
            }
            if (filtros.fiscal === "gravado" && prod.esExentoIVA) {
                return false;
            }
            if (filtros.stock === "bajo" && !prod.tieneStockBajo()) {
                return false;
            }
            if (filtros.stock === "agotado" && prod.cantidad > 0) {
                return false;
            }
            return true;
        });
    }
    filtrarHistorial(filtros) {
        const termino = this.normalizarTexto(filtros.texto);
        const fechaFiltro = filtros.fecha.trim();
        return this._historialTransacciones.filter((tx) => {
            if (filtros.tipo !== "todos" && tx.tipo() !== filtros.tipo) {
                return false;
            }
            if (fechaFiltro && tx.fecha !== fechaFiltro) {
                return false;
            }
            if (termino) {
                const ticket = this.normalizarTexto(tx.ticket);
                const contraparte = this.normalizarTexto(tx.contraparte);
                const detalle = this.normalizarTexto(tx.detalle.join(" "));
                if (!ticket.includes(termino) &&
                    !contraparte.includes(termino) &&
                    !detalle.includes(termino)) {
                    return false;
                }
            }
            return true;
        });
    }
    generarCierreDiario(fecha) {
        const fechaObjetivo = fecha.trim() || this.obtenerFechaLocalHoy();
        const transaccionesDia = this._historialTransacciones.filter((tx) => tx.fecha === fechaObjetivo);
        let cantidadVentas = 0;
        let cantidadCompras = 0;
        let cantidadMixtas = 0;
        let totalVentasUSD = 0;
        let totalComprasUSD = 0;
        let ivaRecaudadoUSD = 0;
        let gananciaBrutaUSD = 0;
        for (const tx of transaccionesDia) {
            if (tx.tipo() === "venta")
                cantidadVentas++;
            else if (tx.tipo() === "compra")
                cantidadCompras++;
            else
                cantidadMixtas++;
            totalVentasUSD += tx.impactoVentasUSD();
            totalComprasUSD += tx.impactoComprasUSD();
            ivaRecaudadoUSD += tx.ivaUSD;
            gananciaBrutaUSD += tx.impactoGananciaUSD();
        }
        totalVentasUSD = +totalVentasUSD.toFixed(2);
        totalComprasUSD = +totalComprasUSD.toFixed(2);
        ivaRecaudadoUSD = +ivaRecaudadoUSD.toFixed(2);
        gananciaBrutaUSD = +gananciaBrutaUSD.toFixed(2);
        const balanceNetoUSD = +(totalVentasUSD - totalComprasUSD).toFixed(2);
        return {
            fecha: fechaObjetivo,
            tasaBCV: this._tasaActualBCV,
            cantidadTickets: transaccionesDia.length,
            cantidadVentas,
            cantidadCompras,
            cantidadMixtas,
            totalVentasUSD,
            totalVentasBs: +(totalVentasUSD * this._tasaActualBCV).toFixed(2),
            totalComprasUSD,
            totalComprasBs: +(totalComprasUSD * this._tasaActualBCV).toFixed(2),
            ivaRecaudadoUSD,
            gananciaBrutaUSD,
            gananciaBrutaBs: +(gananciaBrutaUSD * this._tasaActualBCV).toFixed(2),
            balanceNetoUSD,
            balanceNetoBs: +(balanceNetoUSD * this._tasaActualBCV).toFixed(2),
            transacciones: transaccionesDia,
        };
    }
    crearObjetoRespaldo() {
        return {
            version: "5.0",
            fechaRespaldo: this.obtenerFechaLocalHoy(),
            tasaActualBCV: this._tasaActualBCV,
            productos: this._listaProductos.map((p) => p.toJSON()),
            historialTransacciones: this._historialTransacciones.map((t) => t.toJSON()),
        };
    }
    restaurarDesdeRespaldoJSON(contenidoJSON) {
        try {
            const datos = JSON.parse(contenidoJSON);
            if (!datos ||
                !Array.isArray(datos.productos) ||
                !Array.isArray(datos.historialTransacciones)) {
                return {
                    ok: false,
                    mensaje: "El archivo no corresponde a un respaldo válido de Mi Negocio.",
                };
            }
            this._listaProductos = this.reconstruirProductos(datos.productos);
            const { historial } = this.reconstruirHistorial(datos.historialTransacciones);
            this._historialTransacciones = historial;
            this._carritoActual = [];
            if (datos.tasaActualBCV && +datos.tasaActualBCV > 0) {
                this.tasaActualBCV = +datos.tasaActualBCV;
            }
            this.guardarProductosEnStorage();
            this.guardarHistorialEnStorage();
            return {
                ok: true,
                mensaje: `Respaldo restaurado: ${this._listaProductos.length} artículos y ${this._historialTransacciones.length} transacciones.`,
            };
        }
        catch {
            return {
                ok: false,
                mensaje: "No se pudo leer el archivo JSON. Verifica que no esté dañado.",
            };
        }
    }
    calcCapitalInvertidoInventario() {
        let total = 0;
        for (const prod of this._listaProductos) {
            total += prod.calcCostoStockUSD();
        }
        return +total.toFixed(2);
    }
    calcValorVentaInventario() {
        let total = 0;
        for (const prod of this._listaProductos) {
            total += prod.calcValorVentaStockUSD();
        }
        return +total.toFixed(2);
    }
    calcResumenStock() {
        let articulosDisponibles = 0;
        let articulosAgotados = 0;
        let totalUnidades = 0;
        let totalKilogramos = 0;
        for (const prod of this._listaProductos) {
            if (prod.cantidad > 0) {
                articulosDisponibles++;
            }
            else {
                articulosAgotados++;
            }
            if (prod.tipo() === "peso") {
                totalKilogramos += prod.cantidad;
            }
            else {
                totalUnidades += prod.cantidad;
            }
        }
        return {
            articulosDisponibles,
            totalArticulosCatalogo: this._listaProductos.length,
            articulosAgotados,
            totalUnidades: Math.trunc(totalUnidades),
            totalKilogramos: +totalKilogramos.toFixed(2),
        };
    }
    calcTotalVentasHistoricasUSD() {
        let total = 0;
        for (const tx of this._historialTransacciones) {
            total += tx.impactoVentasUSD();
        }
        return +total.toFixed(2);
    }
    calcTotalComprasHistoricasUSD() {
        let total = 0;
        for (const tx of this._historialTransacciones) {
            total += tx.impactoComprasUSD();
        }
        return +total.toFixed(2);
    }
    calcGananciaTotalHistoricaUSD() {
        let total = 0;
        for (const tx of this._historialTransacciones) {
            total += tx.impactoGananciaUSD();
        }
        return +total.toFixed(2);
    }
    obtenerAlertasStock() {
        return this._listaProductos.filter((prod) => prod.tieneStockBajo());
    }
    calcResumenCarrito() {
        let totalArticulos = 0;
        let subtotalUSD = 0;
        let ivaUSD = 0;
        let totalUSD = 0;
        let gananciaUSD = 0;
        for (const item of this._carritoActual) {
            totalArticulos += item.cantidad;
            subtotalUSD += item.subtotalUSD;
            ivaUSD += item.ivaUSD;
            totalUSD += item.totalUSD;
            gananciaUSD += item.gananciaUSD;
        }
        return {
            totalArticulos: +totalArticulos.toFixed(2),
            subtotalUSD: +subtotalUSD.toFixed(2),
            ivaUSD: +ivaUSD.toFixed(2),
            totalUSD: +totalUSD.toFixed(2),
            gananciaUSD: +gananciaUSD.toFixed(2),
        };
    }
    cantidadVentaEnCarrito(codigo) {
        return this._carritoActual
            .filter((item) => item.codigo === codigo && item.tipoOperacion === "venta")
            .reduce((acc, item) => acc + item.cantidad, 0);
    }
    agregarAlCarrito(codigo, cantidad, tipoOperacion) {
        const producto = this.buscarProducto(codigo);
        if (!producto) {
            return {
                ok: false,
                mensaje: "No se encontró el producto seleccionado en el inventario.",
            };
        }
        if (!producto.validarCantidad(cantidad)) {
            const detalle = producto.tipo() === "unidad"
                ? "Este artículo se vende por unidad; ingrese un número entero mayor a 0."
                : "Este artículo se vende por peso; ingrese una cantidad igual o mayor al peso mínimo configurado.";
            return { ok: false, mensaje: detalle };
        }
        if (tipoOperacion === "compra" && producto.precioCompraUSD <= 0) {
            return {
                ok: false,
                mensaje: `"${producto.nombre}" tiene costo de compra en $0.00. Edítalo en el catálogo para asignar su precio de compra primero.`,
            };
        }
        if (tipoOperacion === "venta") {
            const yaEnCarrito = this.cantidadVentaEnCarrito(codigo);
            const disponible = +(producto.cantidad - yaEnCarrito).toFixed(3);
            if (cantidad > disponible) {
                return {
                    ok: false,
                    mensaje: `Stock insuficiente para ${producto.nombre}. Disponible para vender: ${producto.formatearCantidad(Math.max(disponible, 0))}.`,
                };
            }
        }
        const precioAplicado = tipoOperacion === "compra"
            ? producto.precioCompraUSD
            : producto.precioVentaUSD;
        const existente = this._carritoActual.find((item) => item.codigo === codigo && item.tipoOperacion === tipoOperacion);
        if (existente) {
            existente.cantidad = +(existente.cantidad + cantidad).toFixed(3);
            existente.subtotalUSD = producto.calcSubtotalPorOperacionUSD(existente.cantidad, tipoOperacion);
            existente.ivaUSD = producto.calcIVA(existente.subtotalUSD);
            existente.totalUSD = +(existente.subtotalUSD + existente.ivaUSD).toFixed(2);
            existente.gananciaUSD = producto.calcGananciaOperacionUSD(existente.cantidad, tipoOperacion);
        }
        else {
            const subtotalUSD = producto.calcSubtotalPorOperacionUSD(cantidad, tipoOperacion);
            const ivaUSD = producto.calcIVA(subtotalUSD);
            const gananciaUSD = producto.calcGananciaOperacionUSD(cantidad, tipoOperacion);
            this._carritoActual.push({
                codigo: producto.codigo,
                nombre: producto.nombre,
                precioCompraUSD: producto.precioCompraUSD,
                precioUSD: precioAplicado,
                cantidad,
                unidad: producto.unidadMedida(),
                tipoOperacion,
                esExentoIVA: producto.esExentoIVA,
                subtotalUSD,
                ivaUSD,
                totalUSD: +(subtotalUSD + ivaUSD).toFixed(2),
                gananciaUSD,
            });
        }
        return { ok: true };
    }
    actualizarCantidadCarrito(indice, direccion) {
        if (indice < 0 || indice >= this._carritoActual.length) {
            return { ok: false, mensaje: "No se encontró el artículo en el ticket." };
        }
        const item = this._carritoActual[indice];
        const producto = this.buscarProducto(item.codigo);
        if (!producto) {
            return {
                ok: false,
                mensaje: `El artículo "${item.nombre}" ya no existe en el inventario.`,
            };
        }
        const paso = producto instanceof mProductoPeso ? producto.pesoMinimoKg : 1;
        const nuevaCantidad = +(item.cantidad + direccion * paso).toFixed(3);
        if (nuevaCantidad <= 0) {
            this.eliminarDelCarrito(indice);
            return { ok: true };
        }
        if (!producto.validarCantidad(nuevaCantidad)) {
            if (direccion < 0) {
                this.eliminarDelCarrito(indice);
                return { ok: true };
            }
            return {
                ok: false,
                mensaje: producto.tipo() === "unidad"
                    ? "La cantidad debe ser un número entero mayor a 0."
                    : "La cantidad debe ser igual o mayor al peso mínimo configurado.",
            };
        }
        if (item.tipoOperacion === "venta") {
            const yaEnOtrasLineas = this.cantidadVentaEnCarrito(item.codigo) - item.cantidad;
            const disponible = +(producto.cantidad - yaEnOtrasLineas).toFixed(3);
            if (nuevaCantidad > disponible) {
                return {
                    ok: false,
                    mensaje: `Stock insuficiente para ${producto.nombre}. Disponible para vender: ${producto.formatearCantidad(Math.max(disponible, 0))}.`,
                };
            }
        }
        item.cantidad = nuevaCantidad;
        item.subtotalUSD = producto.calcSubtotalPorOperacionUSD(nuevaCantidad, item.tipoOperacion);
        item.ivaUSD = producto.calcIVA(item.subtotalUSD);
        item.totalUSD = +(item.subtotalUSD + item.ivaUSD).toFixed(2);
        item.gananciaUSD = producto.calcGananciaOperacionUSD(nuevaCantidad, item.tipoOperacion);
        return { ok: true };
    }
    eliminarDelCarrito(indice) {
        if (indice >= 0 && indice < this._carritoActual.length) {
            this._carritoActual.splice(indice, 1);
        }
    }
    limpiarCarrito() {
        this._carritoActual = [];
    }
    borrarHistorialTransacciones() {
        if (this._historialTransacciones.length === 0) {
            return {
                ok: false,
                mensaje: "El historial de transacciones ya se encuentra vacío.",
            };
        }
        const eliminados = this._historialTransacciones.length;
        this._historialTransacciones = [];
        this.guardarHistorialEnStorage();
        return {
            ok: true,
            mensaje: `Se eliminaron ${eliminados} movimientos del historial. El próximo registro iniciará en Ticket #1.`,
        };
    }
    procesarTicket(encabezado) {
        if (this._carritoActual.length === 0) {
            return {
                ok: false,
                mensaje: "Agrega al menos un artículo a la lista antes de procesar el ticket.",
            };
        }
        const ventasPorCodigo = new Map();
        for (const item of this._carritoActual) {
            const producto = this.buscarProducto(item.codigo);
            if (!producto) {
                return {
                    ok: false,
                    mensaje: `El artículo "${item.nombre}" ya no existe en el inventario.`,
                };
            }
            if (item.tipoOperacion === "venta") {
                const acumulado = (ventasPorCodigo.get(item.codigo) ?? 0) + item.cantidad;
                ventasPorCodigo.set(item.codigo, acumulado);
                if (acumulado > producto.cantidad) {
                    return {
                        ok: false,
                        mensaje: `Stock insuficiente para completar la venta de ${item.nombre}.`,
                    };
                }
            }
        }
        const resumen = this.calcResumenCarrito();
        let totalVentasUSD = 0;
        let totalComprasUSD = 0;
        for (const item of this._carritoActual) {
            if (item.tipoOperacion === "venta") {
                totalVentasUSD += item.totalUSD;
            }
            else {
                totalComprasUSD += item.totalUSD;
            }
        }
        const numeroTicket = this.generarNumeroTicket();
        const detalle = this._carritoActual.map((item) => `${item.nombre} x${item.cantidad} ${item.unidad} (${item.tipoOperacion === "compra" ? "Compra" : "Venta"})`);
        const tiposUnicos = new Set(this._carritoActual.map((i) => i.tipoOperacion));
        const datosBase = {
            ticket: numeroTicket,
            fecha: encabezado.fecha || this.obtenerFechaLocalHoy(),
            contraparte: encabezado.contraparte,
            usuario: encabezado.usuario,
            subtotalUSD: resumen.subtotalUSD,
            ivaUSD: resumen.ivaUSD,
            totalUSD: resumen.totalUSD,
            gananciaUSD: resumen.gananciaUSD,
            detalle,
        };
        let transaccion;
        if (tiposUnicos.size === 1 && tiposUnicos.has("venta")) {
            transaccion = new mVenta(datosBase);
        }
        else if (tiposUnicos.size === 1 && tiposUnicos.has("compra")) {
            transaccion = new mCompra(datosBase);
        }
        else {
            transaccion = new mTransaccionMixta({
                ...datosBase,
                totalVentasUSD: +totalVentasUSD.toFixed(2),
                totalComprasUSD: +totalComprasUSD.toFixed(2),
            });
        }
        transaccion.aplicarAlInventario(this._carritoActual, (codigo) => this.buscarProducto(codigo));
        this._historialTransacciones.push(transaccion);
        this._carritoActual = [];
        this.guardarProductosEnStorage();
        this.guardarHistorialEnStorage();
        return {
            ok: true,
            mensaje: `Transacción ${numeroTicket} procesada correctamente (${transaccion.etiquetaTipo()}).`,
            ticket: numeroTicket,
        };
    }
    generarNumeroTicket() {
        let maxNumero = 0;
        for (const tx of this._historialTransacciones) {
            const coincidencia = tx.ticket.match(/^Ticket #(\d+)$/i);
            if (coincidencia) {
                const num = parseInt(coincidencia[1], 10);
                if (num > maxNumero)
                    maxNumero = num;
            }
        }
        const siguiente = Math.max(maxNumero, this._historialTransacciones.length) + 1;
        return `Ticket #${siguiente}`;
    }
    guardarProductosEnStorage() {
        const planos = this._listaProductos.map((prod) => prod.toJSON());
        localStorage.setItem(KEY_PRODUCTOS, JSON.stringify(planos));
    }
    guardarHistorialEnStorage() {
        const planos = this._historialTransacciones.map((tx) => tx.toJSON());
        localStorage.setItem(KEY_HISTORIAL, JSON.stringify(planos));
    }
    reconstruirProductos(planos) {
        return planos.map((p) => {
            const precioVentaUSD = +(p.precioVentaUSD ??
                p.precioUSD ??
                p._precioUSD ??
                0);
            const precioCompraUSD = +(p.precioCompraUSD ?? 0);
            const base = {
                codigo: p.codigo ?? p._codigo ?? `PROD-${Date.now()}`,
                nombre: p.nombre ?? p._nombre ?? "Sin nombre",
                cantidad: +(p.cantidad ?? p._cantidad ?? 0),
                precioCompraUSD,
                precioVentaUSD,
                esExentoIVA: Boolean(p.esExentoIVA ?? false),
            };
            if (p.tipo === "peso") {
                return new mProductoPeso({
                    ...base,
                    pesoMinimoKg: p.pesoMinimoKg,
                });
            }
            return new mProductoUnidad(base);
        });
    }
    reconstruirHistorial(planos) {
        const fueRenumerado = planos.some((tx) => !tx.ticket || !/^Ticket #\d+$/.test(tx.ticket));
        const historial = planos.map((tx, indice) => {
            const totalMovimiento = +(tx.totalMovimientoUSD ?? tx.total ?? 0);
            const ivaUSD = +(tx.ivaUSD ?? 0);
            const subtotalUSD = +(tx.subtotalUSD ?? totalMovimiento - ivaUSD);
            const gananciaUSD = +(tx.gananciaUSD ?? 0);
            const numeroTicket = fueRenumerado
                ? `Ticket #${indice + 1}`
                : tx.ticket ?? `Ticket #${indice + 1}`;
            const base = {
                ticket: numeroTicket,
                fecha: tx.fecha ?? "",
                contraparte: tx.contraparte ?? "Mostrador",
                usuario: tx.usuario ?? "Leiro",
                subtotalUSD,
                ivaUSD,
                totalUSD: totalMovimiento,
                gananciaUSD,
                detalle: Array.isArray(tx.detalle) ? tx.detalle : [],
            };
            if (tx.tipo === "compra") {
                return new mCompra(base);
            }
            if (tx.tipo === "mixta") {
                return new mTransaccionMixta({
                    ...base,
                    totalVentasUSD: +(tx.totalVentasUSD ?? 0),
                    totalComprasUSD: +(tx.totalComprasUSD ?? 0),
                });
            }
            return new mVenta(base);
        });
        return { historial, fueRenumerado };
    }
    cargarDeStorage() {
        const tasaGuardada = localStorage.getItem(KEY_TASA_BCV);
        if (tasaGuardada && +tasaGuardada > 0) {
            this._tasaActualBCV = +tasaGuardada;
            this._tieneTasaBCV = true;
        }
        try {
            const datosProductos = localStorage.getItem(KEY_PRODUCTOS);
            if (datosProductos) {
                const planos = JSON.parse(datosProductos);
                this._listaProductos = this.reconstruirProductos(planos);
            }
        }
        catch {
            this._listaProductos = [];
        }
        try {
            const datosHistorial = localStorage.getItem(KEY_HISTORIAL);
            if (datosHistorial) {
                const planos = JSON.parse(datosHistorial);
                const { historial, fueRenumerado } = this.reconstruirHistorial(planos);
                this._historialTransacciones = historial;
                if (fueRenumerado && historial.length > 0) {
                    this.guardarHistorialEnStorage();
                }
            }
        }
        catch {
            this._historialTransacciones = [];
        }
    }
}
