# Gestor de Negocio

Sistema de gestión de inventario y transacciones para pequeños negocios, desarrollado en **TypeScript** con arquitectura **MVC**, **Herencia y Polimorfismo**, conversión automática USD/Bs en tiempo real y diseño empresarial.

Nació de la necesidad real de organizar el inventario de una bodega y evolucionó desde un prototipo inicial en JavaScript vanilla hacia una arquitectura orientada a objetos tipada y escalable.

**Demo en vivo:** https://leiroperoza.github.io/Gestor-De-Negocio/

## Motivación

Quería aplicar los conceptos de Programación Orientada a Objetos (clases abstractas, interfaces, herencia y polimorfismo) a un problema real y cotidiano: llevar el control de productos, ventas, compras, IVA y doble moneda (USD/Bs) en una bodega en Venezuela.

## Funcionalidades

* **Catálogo polimórfico de productos**: soporte para artículos **por unidad** (empaquetados, cantidades enteras) y **por peso/granel** (kilogramos con decimales y peso mínimo configurable, por ejemplo, para frutas y verduras).
* **Régimen fiscal (IVA)**: distinción entre productos **Exentos** (cesta básica) y gravados con **IVA 16%**, con desglose automático en cada ticket.
* **Conversión automática USD/Bs**: consulta en tiempo real la tasa oficial del BCV desde [DolarAPI](https://dolarapi.com/), con estado de carga y respaldo offline de la última tasa válida conocida.
* **Transacciones polimórficas**: registro de **Ventas** (salida de stock), **Compras** (entrada de stock) y operaciones **Mixtas**, guardando cliente/proveedor, operador, fecha y desglose por ítem.
* **Panel principal (Dashboard)**: métricas consolidadas de ventas totales, compras, existencias y alertas inteligentes de stock bajo según el umbral de cada tipo de producto.
* **Persistencia local**: almacenamiento automático en `localStorage` con reconstrucción de instancias de subclases y retrocompatibilidad.

## Arquitectura y Tecnologías

* **TypeScript** (modo `strict`, ES Modules)
* **Arquitectura MVC** desacoplada mediante interfaces (`models`, `views`, `controllers`, `interfaces`)
* **Doble jerarquía de Herencia y Polimorfismo**:
  * `mProducto` *(abstract)* $\rightarrow$ `mProductoUnidad`, `mProductoPeso`
  * `mTransaccion` *(abstract)* $\rightarrow$ `mVenta`, `mCompra`, `mTransaccionMixta`
* **HTML5 / CSS3** paleta neutra funcional y diseño responsivo hasta 360px
* **[DolarAPI](https://dolarapi.com/)** + `localStorage`

## Estructura del proyecto

```text
├── index.html
├── tsconfig.json
├── styles/
│   └── styles.css
├── src/
│   ├── main.ts
│   ├── interfaces/
│   │   ├── iInventario.ts
│   │   ├── iProducto.ts
│   │   └── iTransaccion.ts
│   ├── models/
│   │   ├── mInventario.ts
│   │   ├── mProducto.ts
│   │   ├── mProductoUnidad.ts
│   │   ├── mProductoPeso.ts
│   │   ├── mTransaccion.ts
│   │   ├── mVenta.ts
│   │   ├── mCompra.ts
│   │   └── mTransaccionMixta.ts
│   ├── views/
│   │   ├── vInventario.ts
│   │   └── vProducto.ts
│   └── controllers/
│       ├── cInventario.ts
│       └── cProducto.ts
└── dist/
└── dist/
