# Gestor de Negocio

Sistema web empresarial de gestión de inventario, caja, costos, ganancias y control de usuarios para pequeños negocios, desarrollado en **TypeScript** con arquitectura **MVC**, **4 jerarquías de Herencia y Polimorfismo**, tasa BCV en tiempo real y diseño funcional responsivo.

Nació de la necesidad real de organizar las operaciones diarias de una bodega en Venezuela y evolucionó desde un prototipo en JavaScript vanilla hacia una arquitectura orientada a objetos tipada en modo estricto.

**Demo en vivo:** https://leiroperoza.github.io/Gestor-De-Negocio/

## Funcionalidades principales

* **Catálogo polimórfico de productos (CRUD completo):**
  * Artículos **por unidad** (cantidades enteras, alerta de stock `< 5 und`) y **por peso / granel** (kilogramos decimales, peso mínimo configurable y alerta `< 2 kg`).
  * **Precio de compra (costo)** y **precio de venta (público)** con calculadora en vivo de ganancia unitaria y porcentaje sobre el costo.
  * Soporte para régimen fiscal (**Exento / precio final** o **IVA 16%**).
  * Edición, eliminación segura (con bloqueo si el artículo está en un ticket abierto), **buscador expansible** y filtros combinados sin distinción de tildes.
* **Caja y transacciones polimórficas:**
  * Registro de **Ventas** (aplica precio público y calcula ganancia bruta real sin IVA), **Compras** (aplica costo de proveedor) y operaciones **Mixtas**.
  * Numeración secuencial estricta (`Ticket #1`, `Ticket #2`...), control de stock acumulado en carrito, edición de líneas y limpieza del historial protegida por confirmación.
* **Panel Principal por período (`Hoy` / `Histórico total`):**
  * Ganancia bruta real (USD y Bs), ventas, capital invertido en almacén (al costo), compras, existencias totales y alertas inteligentes de stock bajo.
* **Cierre Diario y Respaldos:**
  * Cierre de caja por fecha local con desglose de ventas, compras, IVA, balance neto y ganancia del día.
  * **Exportación a CSV** compatible con Excel (UTF-8 BOM) y **Respaldo / Restauración en JSON**.
* **Multiusuario con Roles Polimórficos:**
  * Configuración inicial privada de **Administrador** (sin credenciales expuestas en el código), cambio de PIN y botones para mostrar/ocultar PIN.
  * **`mAdmin`**: control completo sobre inventario, costos, ganancias, compras, respaldos, historial y operadores.
  * **`mCajero`**: facturación de ventas con ocultamiento automático de costos de proveedor, ganancias reales, edición de catálogo y respaldos.
* **Conversión automática USD / Bs:**
  * Consulta en vivo a [DolarAPI](https://dolarapi.com/) con estado de carga y respaldo offline de la última tasa válida conocida.

## Arquitectura y Diseño

* **TypeScript (`strict: true`, ES2022 Modules)**
* **MVC desacoplado mediante interfaces** (`models`, `views`, `controllers`, `interfaces`)
* **4 jerarquías de Herencia y Polimorfismo:**
  1. `mProducto` *(abstract)* $\rightarrow$ `mProductoUnidad`, `mProductoPeso`
  2. `mTransaccion` *(abstract)* $\rightarrow$ `mVenta`, `mCompra`, `mTransaccionMixta`
  3. `mExportador` *(abstract)* $\rightarrow$ `mExportadorCierreCSV`, `mExportadorRespaldoJSON`
  4. `mUsuario` *(abstract)* $\rightarrow$ `mAdmin`, `mCajero`
* **Diseño UI Empresarial (CSS3):**
  * Sistema de espaciado estricto en múltiplos de 4px (`4, 8, 16, 24, 32`).
  * Jerarquía visual dominante `2.5x` (`40px` KPI principal frente a `16px` cuerpo).
  * Paleta funcional monocromática de 5 grises neutros + 1 único color de acento reservado para la acción principal, con contraste accesible WCAG AA/AAA.
  * Comportamiento responsivo probado hasta `360px` de ancho.

## Estructura del proyecto

```text
├── index.html
├── tsconfig.json
├── styles/
│   └── styles.css
├── src/
│   ├── main.ts
│   ├── interfaces/
│   │   ├── iExportacion.ts
│   │   ├── iInventario.ts
│   │   ├── iProducto.ts
│   │   ├── iTransaccion.ts
│   │   └── iUsuario.ts
│   ├── models/
│   │   ├── mAdmin.ts
│   │   ├── mCajero.ts
│   │   ├── mCompra.ts
│   │   ├── mExportador.ts
│   │   ├── mExportadorCierreCSV.ts
│   │   ├── mExportadorRespaldoJSON.ts
│   │   ├── mGestorUsuarios.ts
│   │   ├── mInventario.ts
│   │   ├── mProducto.ts
│   │   ├── mProductoPeso.ts
│   │   ├── mProductoUnidad.ts
│   │   ├── mTransaccion.ts
│   │   ├── mTransaccionMixta.ts
│   │   ├── mUsuario.ts
│   │   └── mVenta.ts
│   ├── views/
│   │   ├── vInventario.ts
│   │   ├── vProducto.ts
│   │   └── vUsuario.ts
│   └── controllers/
│       ├── cInventario.ts
│       ├── cProducto.ts
│       └── cUsuario.ts
└── dist/
```

## Cómo ejecutarlo localmente

1. Clona el repositorio:
   ```powershell
   git clone https://github.com/LeiroPeroza/Gestor-De-Negocio.git
   ```
2. Si realizas cambios en `src/`, compila TypeScript:
   ```powershell
   tsc --watch
   ```
3. Abre `index.html` con un servidor estático (como **Live Server** en VS Code). En el primer uso el sistema te pedirá crear tu cuenta inicial de Administrador.

## Próxima etapa (Fase 7)

* Migración de persistencia local (`localStorage`) hacia base de datos en la nube y autenticación real con **Supabase (PostgreSQL + RLS)** para sincronización multidispositivo en tiempo real.

---

Proyecto desarrollado durante **Programación I — Ingeniería Informática (UCLA)**.