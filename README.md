# Gestor de Negocio

Sistema web empresarial de gestión de inventario, caja, costos, ganancias y control de usuarios para pequeños negocios, desarrollado con **Vite + TypeScript (`strict: true`)**, arquitectura **MVC + Patrón Repositorio**, **4 jerarquías de Herencia y Polimorfismo**, persistencia en la nube con **Supabase (PostgreSQL + Auth + RLS)**, **PWA instalable (WebAPK)** y resiliencia offline.

Nació de la necesidad real de organizar las operaciones diarias de una bodega en Venezuela y evolucionó desde un prototipo en JavaScript vanilla hacia una aplicación full-stack tipada, segura y lista para instalarse en Android y escritorio.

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
  * **`mAdmin`**: control completo sobre inventario, costos, ganancias, compras, respaldos, historial y operadores.
  * **`mCajero`**: facturación de ventas con ocultamiento automático de costos de proveedor, ganancias reales, edición de catálogo y respaldos.
* **Nube y Seguridad Multi-Tenant con Supabase (Fase 7):**
  * Esquema SQL multi-tenant (`supabase/schema.sql`) con las tablas `empresas`, `perfiles_usuario`, `invitaciones_operadores`, `productos`, `transacciones`, `movimientos_inventario` (Kardex inmutable) y `bitacora_auditoria`.
  * Bloqueo total al rol anónimo (`anon` / `PUBLIC`), **RLS obligatorio** en el 100% de las tablas (cero políticas `USING (true)` / `WITH CHECK (true)`) y funciones auxiliares internas aisladas en un esquema `private` no expuesto por PostgREST.
  * Anti-escalada de privilegios en `perfiles_usuario` (sin `INSERT`/`UPDATE`/`DELETE` directo desde la API REST) y permisos de ejecución explícitos por función (sin `GRANT EXECUTE ON ALL FUNCTIONS` global).
  * RPCs atómicos y validados en servidor (`procesar_transaccion_atomica`, `completar_onboarding_negocio`, `vincular_invitacion_pendiente`, `desactivar_operador`, `anular_transaccion`, `registrar_ajuste_stock`).
  * Autenticación por correo/contraseña con onboarding resiliente tras confirmación de correo, invitación de operadores y botón para **migrar datos previos de `localStorage` a la nube** en un clic.
* **Patrón Repositorio y Resiliencia Offline:**
  * Contrato `iRepositorio` implementado por `rSupabase` y `rLocalStorage`: si no hay `.env` configurado, la aplicación sigue funcionando en **Modo Local / Demo** sin romperse.
  * Indicador discreto de estado de conexión (`En línea` / `Sin conexión`) y cola local de sincronización (`sColaOffline`) para operaciones realizadas sin internet.
* **PWA Instalable (WebAPK) y UX / Accesibilidad:**
  * Manifiesto válido (`public/manifest.json`), íconos PNG reales (`192×192` y `512×512`, con entradas separadas `any` y `maskable`), Service Worker (`public/sw.js`) con estrategia *Network-First* que excluye peticiones a `supabase.co` y métodos de escritura, y `public/_redirects` listo para Netlify Drop.
  * Cero `alert()` / `confirm()` nativos (modales propios y notificaciones inline con `role="status"` y `role="alert"`), escape HTML contra XSS, fechas calculadas en hora local del dispositivo, contraste WCAG AA y diseño responsivo hasta `360px` de ancho sin scroll horizontal.
* **Conversión automática USD / Bs:**
  * Consulta en vivo a [DolarAPI](https://dolarapi.com/) con estado de carga y respaldo offline de la última tasa válida conocida.

## Arquitectura y Diseño

* **Vite + TypeScript (`strict: true`, ES2022 Modules) + `@supabase/supabase-js`**
* **MVC desacoplado mediante interfaces + Patrón Repositorio** (`iRepositorio` → `rSupabase` / `rLocalStorage`)
* **4 jerarquías de Herencia y Polimorfismo:**
  1. `mProducto` *(abstract)* → `mProductoUnidad`, `mProductoPeso`
  2. `mTransaccion` *(abstract)* → `mVenta`, `mCompra`, `mTransaccionMixta`
  3. `mExportador` *(abstract)* → `mExportadorCierreCSV`, `mExportadorRespaldoJSON`
  4. `mUsuario` *(abstract)* → `mAdmin`, `mCajero`
* **Diseño UI Empresarial (CSS3):**
  * Sistema de espaciado estricto en múltiplos de 4px (`4, 8, 16, 24, 32`).
  * Jerarquía visual dominante `2.5x` (`40px` KPI principal frente a `16px` cuerpo).
  * Paleta funcional monocromática de 5 grises neutros + 1 único color de acento reservado para la acción principal, con contraste accesible WCAG AA/AAA.
  * Comportamiento responsivo probado hasta `360px` de ancho.

## Estructura del proyecto

```text
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── .env.example
├── public/
│   ├── _redirects
│   ├── manifest.json
│   ├── sw.js
│   └── icons/
│       ├── icon-192.png
│       └── icon-512.png
├── supabase/
│   └── schema.sql
├── styles/
│   └── styles.css
└── src/
    ├── main.ts
    ├── vite-env.d.ts
    ├── interfaces/
    │   ├── iExportacion.ts
    │   ├── iInventario.ts
    │   ├── iProducto.ts
    │   ├── iRepositorio.ts
    │   ├── iTransaccion.ts
    │   └── iUsuario.ts
    ├── models/
    │   ├── mAdmin.ts
    │   ├── mCajero.ts
    │   ├── mCompra.ts
    │   ├── mExportador.ts
    │   ├── mExportadorCierreCSV.ts
    │   ├── mExportadorRespaldoJSON.ts
    │   ├── mGestorUsuarios.ts
    │   ├── mInventario.ts
    │   ├── mProducto.ts
    │   ├── mProductoPeso.ts
    │   ├── mProductoUnidad.ts
    │   ├── mTransaccion.ts
    │   ├── mTransaccionMixta.ts
    │   ├── mUsuario.ts
    │   └── mVenta.ts
    ├── repositories/
    │   ├── rLocalStorage.ts
    │   └── rSupabase.ts
    ├── services/
    │   ├── sColaOffline.ts
    │   └── sSupabase.ts
    ├── utils/
    │   └── formato.ts
    ├── views/
    │   ├── vAuth.ts
    │   ├── vInventario.ts
    │   ├── vProducto.ts
    │   └── vUsuario.ts
    └── controllers/
        ├── cInventario.ts
        ├── cProducto.ts
        └── cUsuario.ts
```

## Cómo ejecutarlo localmente

1. Clona el repositorio e instala las dependencias:
   ```powershell
   git clone https://github.com/LeiroPeroza/Gestor-De-Negocio.git
   cd "Gestor-De-Negocio"
   npm install
   ```
2. *(Opcional — para activar el modo en la nube)*:
   * Ejecuta `supabase/schema.sql` en el **SQL Editor** de tu proyecto en Supabase y verifica en **Advisors → Security Advisor** que haya `0` errores críticos.
   * Copia `.env.example` como `.env` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (llave pública `sb_publishable_...` o JWT `eyJ...`). **Nunca** coloques `sb_secret_...` ni `service_role` en el frontend.
   * Si omites `.env`, la app arranca automáticamente en **Modo Local / Demo**.
3. Inicia el servidor de desarrollo:
   ```powershell
   npm run dev
   ```
4. Compila para producción (genera `dist/`; se despliega automáticamente en **GitHub Pages** mediante GitHub Actions al hacer push/merge a `main`, o manualmente en Netlify Drop):
   ```powershell
   npm run build
   ```

## Lo que aprendí

Este proyecto me permitió pasar de una aplicación académica local a entender decisiones reales de arquitectura, seguridad y despliegue en producción:

* **POO, MVC y Patrón Repositorio:** desacoplar la persistencia detrás de `iRepositorio` (junto con herencia y polimorfismo en modelos) me permitió agregar Supabase y una cola offline sin reescribir la lógica de negocio ni las vistas existentes.
* **Seguridad real en PostgreSQL y Supabase (RLS):** aprendí a diseñar esquemas multi-tenant aislados por `empresa_id`, bloquear por completo los roles `anon` y `PUBLIC`, evitar recursión infinita en políticas RLS moviendo funciones auxiliares a un esquema `private`, impedir la escalada de privilegios en `perfiles_usuario`, distinguir cuándo usar `SECURITY DEFINER` (con `SET search_path = public` y validación interna de `auth.uid()`) frente a `SECURITY INVOKER`, y auditar advertencias reales como el lint `0029` del **Security Advisor** (revocando permisos amplios como `GRANT EXECUTE ON ALL FUNCTIONS`).
* **Integridad de inventario en el servidor:** entendí por qué los precios, totales y descuentos de stock nunca deben confiarse al cliente. Usar transacciones atómicas en SQL con bloqueo `FOR UPDATE`, `pg_advisory_xact_lock`, un Kardex inmutable (`movimientos_inventario`) y una bitácora de auditoría evita condiciones de carrera, sobreventas por líneas duplicadas y borrados silenciosos.
* **PWA, modo offline y detalles de producción:** conocí los requisitos reales para que Android reconozca una WebAPK instalable (íconos PNG separados para `any` y `maskable`, manifiesto completo y Service Worker sin rutas de desarrollo que fallen con 404 ni caché de peticiones a APIs), además de la importancia de manejar colas offline, calcular fechas en la zona horaria local (evitando `toISOString().slice(0, 10)`) y escapar todo HTML dinámico para prevenir XSS.
* **Accesibilidad, diseño funcional y flujo Git:** comprobé cuánto mejora la experiencia reemplazar `alert()`/`confirm()` nativos por modales propios y regiones ARIA (`role="status"`, `role="alert"`), cuidar el contraste WCAG AA y probar el layout hasta `360px` de ancho. También afiancé un flujo de trabajo ordenado con ramas (`feat/...`, `fix/...`), Pull Requests y un `.gitignore` limpio para secretos (`.env`) y artefactos compilados (`dist/`).

---

Proyecto desarrollado durante **Programación I — Ingeniería Informática (UCLA)**.
