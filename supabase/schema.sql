-- =============================================================================
-- Mi Negocio — Control de Bodega
-- Esquema SQL de producción para Supabase / PostgreSQL (2026)
-- Seguridad: Multi-tenant estricto por empresa_id, RLS obligatorio en 100% de
-- tablas, bloqueo total al rol anon/PUBLIC y RPCs SECURITY DEFINER blindados.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Esquema privado (no expuesto por PostgREST) y bloqueo preventivo a anon/PUBLIC
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM anon, PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private FROM anon, PUBLIC;

ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, PUBLIC, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA private REVOKE ALL ON FUNCTIONS FROM anon, PUBLIC, authenticated;

-- 2. Utilidad de timestamp (en esquema privado, SECURITY INVOKER)
CREATE OR REPLACE FUNCTION private.fn_actualizar_timestamp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.actualizado_en := now();
  RETURN NEW;
END;
$$;

-- 3. Tablas de negocio (multi-tenant por empresa_id)

CREATE TABLE IF NOT EXISTS public.empresas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL CHECK (char_length(trim(nombre)) >= 2),
  tasa_bcv numeric(14, 4) NOT NULL DEFAULT 0 CHECK (tasa_bcv >= 0),
  creado_en timestamptz NOT NULL DEFAULT now(),
  actualizado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.perfiles_usuario (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  nombre text NOT NULL CHECK (char_length(trim(nombre)) >= 2),
  correo text NOT NULL,
  rol text NOT NULL CHECK (rol IN ('ADMIN', 'OPERADOR')),
  caja_asignada text NOT NULL DEFAULT 'Caja 1',
  activo boolean NOT NULL DEFAULT true,
  creado_en timestamptz NOT NULL DEFAULT now(),
  actualizado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invitaciones_operadores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  correo text NOT NULL CHECK (position('@' in correo) > 1),
  nombre text NOT NULL CHECK (char_length(trim(nombre)) >= 2),
  rol text NOT NULL CHECK (rol IN ('ADMIN', 'OPERADOR')),
  caja_asignada text NOT NULL DEFAULT 'Caja 1',
  creado_por uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  aceptada boolean NOT NULL DEFAULT false,
  creado_en timestamptz NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, correo)
);

CREATE TABLE IF NOT EXISTS public.productos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  codigo text NOT NULL CHECK (char_length(trim(codigo)) > 0),
  nombre text NOT NULL CHECK (char_length(trim(nombre)) > 0),
  tipo text NOT NULL CHECK (tipo IN ('unidad', 'peso')),
  cantidad numeric(14, 3) NOT NULL DEFAULT 0 CHECK (cantidad >= 0),
  precio_compra_usd numeric(14, 2) NOT NULL DEFAULT 0 CHECK (precio_compra_usd >= 0),
  precio_venta_usd numeric(14, 2) NOT NULL CHECK (precio_venta_usd > 0),
  es_exento_iva boolean NOT NULL DEFAULT false,
  peso_minimo_kg numeric(10, 3) NOT NULL DEFAULT 0.05 CHECK (peso_minimo_kg > 0),
  activo boolean NOT NULL DEFAULT true,
  creado_en timestamptz NOT NULL DEFAULT now(),
  actualizado_en timestamptz NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, codigo)
);

CREATE TABLE IF NOT EXISTS public.transacciones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  numero_secuencial integer NOT NULL CHECK (numero_secuencial > 0),
  ticket text NOT NULL,
  fecha date NOT NULL,
  fecha_hora timestamptz NOT NULL DEFAULT now(),
  contraparte text NOT NULL DEFAULT 'Mostrador',
  usuario_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  operador_nombre text NOT NULL DEFAULT 'Operador',
  tipo text NOT NULL CHECK (tipo IN ('venta', 'compra', 'mixta')),
  subtotal_usd numeric(14, 2) NOT NULL DEFAULT 0,
  iva_usd numeric(14, 2) NOT NULL DEFAULT 0,
  ganancia_usd numeric(14, 2) NOT NULL DEFAULT 0,
  total_ventas_usd numeric(14, 2) NOT NULL DEFAULT 0,
  total_compras_usd numeric(14, 2) NOT NULL DEFAULT 0,
  total_movimiento_usd numeric(14, 2) NOT NULL DEFAULT 0,
  tasa_bcv_aplicada numeric(14, 4) NOT NULL DEFAULT 0,
  detalle jsonb NOT NULL DEFAULT '[]'::jsonb,
  estado text NOT NULL DEFAULT 'ACTIVA' CHECK (estado IN ('ACTIVA', 'ANULADA')),
  motivo_anulacion text,
  anulada_por uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  anulada_en timestamptz,
  creado_en timestamptz NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, ticket)
);

-- Kardex inmutable (sin UPDATE ni DELETE directo)
CREATE TABLE IF NOT EXISTS public.movimientos_inventario (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  producto_id uuid REFERENCES public.productos(id) ON DELETE SET NULL,
  producto_codigo text NOT NULL,
  producto_nombre text NOT NULL,
  transaccion_id uuid REFERENCES public.transacciones(id) ON DELETE RESTRICT,
  tipo_movimiento text NOT NULL CHECK (tipo_movimiento IN ('ENTRADA', 'SALIDA', 'AJUSTE', 'MERMA', 'ANULACION')),
  cantidad numeric(14, 3) NOT NULL CHECK (cantidad >= 0),
  stock_anterior numeric(14, 3) NOT NULL CHECK (stock_anterior >= 0),
  stock_nuevo numeric(14, 3) NOT NULL CHECK (stock_nuevo >= 0),
  precio_unitario_usd numeric(14, 2) NOT NULL DEFAULT 0 CHECK (precio_unitario_usd >= 0),
  motivo text NOT NULL,
  usuario_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  fecha_hora timestamptz NOT NULL DEFAULT now()
);

-- Bitácora de auditoría inmutable (solo lectura ADMIN)
CREATE TABLE IF NOT EXISTS public.bitacora_auditoria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  usuario_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  accion text NOT NULL,
  entidad text NOT NULL,
  entidad_id text,
  detalle jsonb NOT NULL DEFAULT '{}'::jsonb,
  creado_en timestamptz NOT NULL DEFAULT now()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_perfiles_empresa ON public.perfiles_usuario (empresa_id);
CREATE INDEX IF NOT EXISTS idx_invitaciones_correo ON public.invitaciones_operadores (lower(correo)) WHERE aceptada = false;
CREATE INDEX IF NOT EXISTS idx_productos_empresa_activo ON public.productos (empresa_id, activo);
CREATE INDEX IF NOT EXISTS idx_transacciones_empresa_fecha ON public.transacciones (empresa_id, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_transacciones_empresa_estado ON public.transacciones (empresa_id, estado);
CREATE INDEX IF NOT EXISTS idx_kardex_empresa_fecha ON public.movimientos_inventario (empresa_id, fecha_hora DESC);
CREATE INDEX IF NOT EXISTS idx_kardex_transaccion ON public.movimientos_inventario (transaccion_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_empresa_fecha ON public.bitacora_auditoria (empresa_id, creado_en DESC);

-- Triggers de actualización
DROP TRIGGER IF EXISTS trg_empresas_updated ON public.empresas;
CREATE TRIGGER trg_empresas_updated
  BEFORE UPDATE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION private.fn_actualizar_timestamp();

DROP TRIGGER IF EXISTS trg_perfiles_updated ON public.perfiles_usuario;
CREATE TRIGGER trg_perfiles_updated
  BEFORE UPDATE ON public.perfiles_usuario
  FOR EACH ROW EXECUTE FUNCTION private.fn_actualizar_timestamp();

DROP TRIGGER IF EXISTS trg_productos_updated ON public.productos;
CREATE TRIGGER trg_productos_updated
  BEFORE UPDATE ON public.productos
  FOR EACH ROW EXECUTE FUNCTION private.fn_actualizar_timestamp();

-- 4. Funciones auxiliares RLS en esquema privado (evitan recursión infinita y no se exponen por REST)

CREATE OR REPLACE FUNCTION private.mi_empresa_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT empresa_id
  FROM public.perfiles_usuario
  WHERE id = auth.uid() AND activo = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.mi_rol()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT rol
  FROM public.perfiles_usuario
  WHERE id = auth.uid() AND activo = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.es_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(private.mi_rol() = 'ADMIN', false);
$$;

-- 5. Habilitar RLS en TODAS las tablas
ALTER TABLE public.empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfiles_usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitaciones_operadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transacciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimientos_inventario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bitacora_auditoria ENABLE ROW LEVEL SECURITY;

-- 6. Políticas RLS estrictas (cero USING (true) / WITH CHECK (true))

-- empresas
DROP POLICY IF EXISTS empresas_select_propia ON public.empresas;
CREATE POLICY empresas_select_propia ON public.empresas
  FOR SELECT TO authenticated
  USING (id = private.mi_empresa_id());

DROP POLICY IF EXISTS empresas_update_admin ON public.empresas;
CREATE POLICY empresas_update_admin ON public.empresas
  FOR UPDATE TO authenticated
  USING (id = private.mi_empresa_id() AND private.es_admin())
  WITH CHECK (id = private.mi_empresa_id() AND private.es_admin());

-- perfiles_usuario (SIN INSERT, UPDATE ni DELETE directo: anti-escalada)
DROP POLICY IF EXISTS perfiles_select_empresa ON public.perfiles_usuario;
CREATE POLICY perfiles_select_empresa ON public.perfiles_usuario
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR (empresa_id = private.mi_empresa_id() AND private.es_admin())
  );

-- invitaciones_operadores (solo ADMIN)
DROP POLICY IF EXISTS invitaciones_select_admin ON public.invitaciones_operadores;
CREATE POLICY invitaciones_select_admin ON public.invitaciones_operadores
  FOR SELECT TO authenticated
  USING (empresa_id = private.mi_empresa_id() AND private.es_admin());

DROP POLICY IF EXISTS invitaciones_insert_admin ON public.invitaciones_operadores;
CREATE POLICY invitaciones_insert_admin ON public.invitaciones_operadores
  FOR INSERT TO authenticated
  WITH CHECK (
    empresa_id = private.mi_empresa_id()
    AND private.es_admin()
    AND creado_por = auth.uid()
  );

DROP POLICY IF EXISTS invitaciones_update_admin ON public.invitaciones_operadores;
CREATE POLICY invitaciones_update_admin ON public.invitaciones_operadores
  FOR UPDATE TO authenticated
  USING (empresa_id = private.mi_empresa_id() AND private.es_admin())
  WITH CHECK (empresa_id = private.mi_empresa_id() AND private.es_admin());

DROP POLICY IF EXISTS invitaciones_delete_admin ON public.invitaciones_operadores;
CREATE POLICY invitaciones_delete_admin ON public.invitaciones_operadores
  FOR DELETE TO authenticated
  USING (empresa_id = private.mi_empresa_id() AND private.es_admin());

-- productos
DROP POLICY IF EXISTS productos_select_empresa ON public.productos;
CREATE POLICY productos_select_empresa ON public.productos
  FOR SELECT TO authenticated
  USING (empresa_id = private.mi_empresa_id());

DROP POLICY IF EXISTS productos_insert_admin ON public.productos;
CREATE POLICY productos_insert_admin ON public.productos
  FOR INSERT TO authenticated
  WITH CHECK (empresa_id = private.mi_empresa_id() AND private.es_admin());

DROP POLICY IF EXISTS productos_update_admin ON public.productos;
CREATE POLICY productos_update_admin ON public.productos
  FOR UPDATE TO authenticated
  USING (empresa_id = private.mi_empresa_id() AND private.es_admin())
  WITH CHECK (empresa_id = private.mi_empresa_id() AND private.es_admin());

DROP POLICY IF EXISTS productos_delete_admin ON public.productos;
CREATE POLICY productos_delete_admin ON public.productos
  FOR DELETE TO authenticated
  USING (empresa_id = private.mi_empresa_id() AND private.es_admin());

-- transacciones (SIN DELETE directo: preserva trazabilidad)
DROP POLICY IF EXISTS transacciones_select_empresa ON public.transacciones;
CREATE POLICY transacciones_select_empresa ON public.transacciones
  FOR SELECT TO authenticated
  USING (empresa_id = private.mi_empresa_id());

DROP POLICY IF EXISTS transacciones_insert_empresa ON public.transacciones;
CREATE POLICY transacciones_insert_empresa ON public.transacciones
  FOR INSERT TO authenticated
  WITH CHECK (
    empresa_id = private.mi_empresa_id()
    AND usuario_id = auth.uid()
    AND (tipo = 'venta' OR private.es_admin())
  );

DROP POLICY IF EXISTS transacciones_update_admin ON public.transacciones;
CREATE POLICY transacciones_update_admin ON public.transacciones
  FOR UPDATE TO authenticated
  USING (empresa_id = private.mi_empresa_id() AND private.es_admin())
  WITH CHECK (empresa_id = private.mi_empresa_id() AND private.es_admin());

-- movimientos_inventario (Kardex inmutable: SIN UPDATE ni DELETE)
DROP POLICY IF EXISTS kardex_select_empresa ON public.movimientos_inventario;
CREATE POLICY kardex_select_empresa ON public.movimientos_inventario
  FOR SELECT TO authenticated
  USING (empresa_id = private.mi_empresa_id());

DROP POLICY IF EXISTS kardex_insert_empresa ON public.movimientos_inventario;
CREATE POLICY kardex_insert_empresa ON public.movimientos_inventario
  FOR INSERT TO authenticated
  WITH CHECK (
    empresa_id = private.mi_empresa_id()
    AND usuario_id = auth.uid()
  );

-- bitacora_auditoria (inmutable, solo lectura ADMIN)
DROP POLICY IF EXISTS auditoria_select_admin ON public.bitacora_auditoria;
CREATE POLICY auditoria_select_admin ON public.bitacora_auditoria
  FOR SELECT TO authenticated
  USING (empresa_id = private.mi_empresa_id() AND private.es_admin());

DROP POLICY IF EXISTS auditoria_insert_empresa ON public.bitacora_auditoria;
CREATE POLICY auditoria_insert_empresa ON public.bitacora_auditoria
  FOR INSERT TO authenticated
  WITH CHECK (
    empresa_id = private.mi_empresa_id()
    AND usuario_id = auth.uid()
  );

-- 7. RPCs seguros (usan auth.uid() internamente, nunca aceptan user_id del cliente)

CREATE OR REPLACE FUNCTION public.vincular_invitacion_pendiente()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_correo text;
  v_inv public.invitaciones_operadores%ROWTYPE;
  v_perfil public.perfiles_usuario%ROWTYPE;
  v_empresa_nombre text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Debes iniciar sesión para continuar.';
  END IF;

  SELECT * INTO v_perfil
  FROM public.perfiles_usuario
  WHERE id = v_uid;

  IF FOUND THEN
    SELECT nombre INTO v_empresa_nombre FROM public.empresas WHERE id = v_perfil.empresa_id;
    RETURN jsonb_build_object(
      'perfil', to_jsonb(v_perfil),
      'empresa_nombre', v_empresa_nombre
    );
  END IF;

  SELECT lower(email) INTO v_correo
  FROM auth.users
  WHERE id = v_uid;

  IF v_correo IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_inv
  FROM public.invitaciones_operadores
  WHERE lower(correo) = v_correo AND aceptada = false
  ORDER BY creado_en ASC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.perfiles_usuario (id, empresa_id, nombre, correo, rol, caja_asignada, activo)
  VALUES (v_uid, v_inv.empresa_id, v_inv.nombre, v_correo, v_inv.rol, v_inv.caja_asignada, true)
  RETURNING * INTO v_perfil;

  UPDATE public.invitaciones_operadores
  SET aceptada = true
  WHERE id = v_inv.id;

  INSERT INTO public.bitacora_auditoria (empresa_id, usuario_id, accion, entidad, entidad_id, detalle)
  VALUES (
    v_inv.empresa_id,
    v_uid,
    'INVITACION_ACEPTADA',
    'perfiles_usuario',
    v_uid::text,
    jsonb_build_object('rol', v_inv.rol, 'correo', v_correo)
  );

  SELECT nombre INTO v_empresa_nombre FROM public.empresas WHERE id = v_perfil.empresa_id;

  RETURN jsonb_build_object(
    'perfil', to_jsonb(v_perfil),
    'empresa_nombre', v_empresa_nombre
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.completar_onboarding_negocio(
  p_nombre_empresa text,
  p_nombre_usuario text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_correo text;
  v_vinculado jsonb;
  v_empresa_id uuid;
  v_empresa_nombre text := trim(COALESCE(p_nombre_empresa, ''));
  v_usuario_nombre text := trim(COALESCE(p_nombre_usuario, ''));
  v_perfil public.perfiles_usuario%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Debes iniciar sesión para crear tu negocio.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.perfiles_usuario WHERE id = v_uid) THEN
    RAISE EXCEPTION 'Tu usuario ya pertenece a un negocio registrado.';
  END IF;

  -- Si existe invitación pendiente para este correo, se vincula con su rol asignado
  v_vinculado := public.vincular_invitacion_pendiente();
  IF v_vinculado IS NOT NULL THEN
    RETURN v_vinculado;
  END IF;

  IF char_length(v_empresa_nombre) < 2 THEN
    RAISE EXCEPTION 'El nombre del negocio debe tener al menos 2 caracteres.';
  END IF;

  IF char_length(v_usuario_nombre) < 2 THEN
    RAISE EXCEPTION 'Tu nombre debe tener al menos 2 caracteres.';
  END IF;

  SELECT lower(email) INTO v_correo FROM auth.users WHERE id = v_uid;

  INSERT INTO public.empresas (nombre)
  VALUES (v_empresa_nombre)
  RETURNING id INTO v_empresa_id;

  INSERT INTO public.perfiles_usuario (id, empresa_id, nombre, correo, rol, caja_asignada, activo)
  VALUES (v_uid, v_empresa_id, v_usuario_nombre, COALESCE(v_correo, ''), 'ADMIN', 'Principal', true)
  RETURNING * INTO v_perfil;

  INSERT INTO public.bitacora_auditoria (empresa_id, usuario_id, accion, entidad, entidad_id, detalle)
  VALUES (
    v_empresa_id,
    v_uid,
    'ONBOARDING_EMPRESA',
    'empresas',
    v_empresa_id::text,
    jsonb_build_object('empresa', v_empresa_nombre, 'admin', v_usuario_nombre)
  );

  RETURN jsonb_build_object(
    'perfil', to_jsonb(v_perfil),
    'empresa_nombre', v_empresa_nombre
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.desactivar_operador(p_objetivo_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_empresa_id uuid := private.mi_empresa_id();
  v_obj public.perfiles_usuario%ROWTYPE;
  v_admins_activos integer;
BEGIN
  IF v_uid IS NULL OR NOT private.es_admin() THEN
    RAISE EXCEPTION 'Solo un administrador puede desactivar operadores.';
  END IF;

  IF p_objetivo_id = v_uid THEN
    RAISE EXCEPTION 'No puedes desactivar tu propia cuenta en sesión.';
  END IF;

  SELECT * INTO v_obj
  FROM public.perfiles_usuario
  WHERE id = p_objetivo_id AND empresa_id = v_empresa_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Operador no encontrado en tu negocio.';
  END IF;

  IF v_obj.rol = 'ADMIN' THEN
    SELECT count(*) INTO v_admins_activos
    FROM public.perfiles_usuario
    WHERE empresa_id = v_empresa_id AND rol = 'ADMIN' AND activo = true;

    IF v_admins_activos <= 1 THEN
      RAISE EXCEPTION 'Debe permanecer al menos un administrador activo.';
    END IF;
  END IF;

  UPDATE public.perfiles_usuario
  SET activo = false
  WHERE id = p_objetivo_id;

  INSERT INTO public.bitacora_auditoria (empresa_id, usuario_id, accion, entidad, entidad_id, detalle)
  VALUES (
    v_empresa_id,
    v_uid,
    'DESACTIVAR_OPERADOR',
    'perfiles_usuario',
    p_objetivo_id::text,
    jsonb_build_object('nombre', v_obj.nombre, 'rol', v_obj.rol)
  );

  RETURN jsonb_build_object('ok', true, 'id', p_objetivo_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.procesar_transaccion_atomica(
  p_fecha date,
  p_contraparte text,
  p_tasa_bcv numeric,
  p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_perfil public.perfiles_usuario%ROWTYPE;
  v_item jsonb;
  v_prod public.productos%ROWTYPE;
  v_codigo text;
  v_tipo_op text;
  v_cantidad numeric(14, 3);
  v_precio numeric(14, 2);
  v_subtotal numeric(14, 2);
  v_iva numeric(14, 2);
  v_total_linea numeric(14, 2);
  v_ganancia_linea numeric(14, 2);
  v_stock_anterior numeric(14, 3);
  v_stock_nuevo numeric(14, 3);
  v_total_subtotal numeric(14, 2) := 0;
  v_total_iva numeric(14, 2) := 0;
  v_total_ganancia numeric(14, 2) := 0;
  v_total_ventas numeric(14, 2) := 0;
  v_total_compras numeric(14, 2) := 0;
  v_total_movimiento numeric(14, 2) := 0;
  v_tiene_venta boolean := false;
  v_tiene_compra boolean := false;
  v_tipo_tx text;
  v_detalle jsonb := '[]'::jsonb;
  v_num integer;
  v_ticket text;
  v_tx public.transacciones%ROWTYPE;
  v_unidad text;
  v_contraparte text := COALESCE(NULLIF(trim(p_contraparte), ''), 'Mostrador');
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Debes iniciar sesión para procesar transacciones.';
  END IF;

  SELECT * INTO v_perfil
  FROM public.perfiles_usuario
  WHERE id = v_uid AND activo = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tu usuario no tiene un perfil activo asignado.';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'El ticket no contiene artículos.';
  END IF;

  -- Serializa la numeración secuencial y validación de stock por empresa
  PERFORM pg_advisory_xact_lock(hashtextextended(v_perfil.empresa_id::text, 0));

  SELECT COALESCE(max(numero_secuencial), 0) + 1 INTO v_num
  FROM public.transacciones
  WHERE empresa_id = v_perfil.empresa_id;

  v_ticket := 'Ticket #' || v_num::text;

  -- Primera pasada: validar permisos, stock y calcular totales desde la BD real
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_codigo := trim(COALESCE(v_item->>'codigo', ''));
    v_tipo_op := lower(trim(COALESCE(v_item->>'tipoOperacion', 'venta')));
    v_cantidad := COALESCE((v_item->>'cantidad')::numeric, 0);

    IF v_tipo_op NOT IN ('venta', 'compra') THEN
      RAISE EXCEPTION 'Tipo de operación inválido: %', v_tipo_op;
    END IF;

    IF v_tipo_op = 'compra' AND v_perfil.rol <> 'ADMIN' THEN
      RAISE EXCEPTION 'Tu rol de Operador solo permite registrar ventas.';
    END IF;

    IF v_cantidad <= 0 THEN
      RAISE EXCEPTION 'La cantidad debe ser mayor a cero.';
    END IF;

    SELECT * INTO v_prod
    FROM public.productos
    WHERE empresa_id = v_perfil.empresa_id AND codigo = v_codigo AND activo = true
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'El producto % no existe o está inactivo.', v_codigo;
    END IF;

    IF v_prod.tipo = 'unidad' AND v_cantidad <> trunc(v_cantidad) THEN
      RAISE EXCEPTION 'El producto "%" se vende por unidades enteras.', v_prod.nombre;
    END IF;

    IF v_prod.tipo = 'peso' AND v_cantidad < v_prod.peso_minimo_kg THEN
      RAISE EXCEPTION 'La cantidad mínima para "%" es % kg.', v_prod.nombre, v_prod.peso_minimo_kg;
    END IF;

    IF v_tipo_op = 'venta' AND v_cantidad > v_prod.cantidad THEN
      RAISE EXCEPTION 'Stock insuficiente para "%". Disponible: %.', v_prod.nombre, v_prod.cantidad;
    END IF;

    IF v_tipo_op = 'compra' AND v_prod.precio_compra_usd <= 0 THEN
      RAISE EXCEPTION 'El producto "%" no tiene precio de compra configurado.', v_prod.nombre;
    END IF;

    v_precio := CASE WHEN v_tipo_op = 'compra' THEN v_prod.precio_compra_usd ELSE v_prod.precio_venta_usd END;
    v_subtotal := round(v_precio * v_cantidad, 2);
    v_iva := CASE WHEN v_prod.es_exento_iva THEN 0 ELSE round(v_subtotal * 0.16, 2) END;
    v_total_linea := v_subtotal + v_iva;
    v_ganancia_linea := CASE
      WHEN v_tipo_op = 'venta' THEN round((v_prod.precio_venta_usd - v_prod.precio_compra_usd) * v_cantidad, 2)
      ELSE 0
    END;

    v_total_subtotal := v_total_subtotal + v_subtotal;
    v_total_iva := v_total_iva + v_iva;
    v_total_ganancia := v_total_ganancia + v_ganancia_linea;
    v_total_movimiento := v_total_movimiento + v_total_linea;

    IF v_tipo_op = 'venta' THEN
      v_tiene_venta := true;
      v_total_ventas := v_total_ventas + v_total_linea;
    ELSE
      v_tiene_compra := true;
      v_total_compras := v_total_compras + v_total_linea;
    END IF;

    v_unidad := CASE WHEN v_prod.tipo = 'peso' THEN 'kg' ELSE 'und' END;
    v_detalle := v_detalle || to_jsonb(
      v_prod.nombre || ' x' || v_cantidad::text || ' ' || v_unidad ||
      CASE WHEN v_tipo_op = 'compra' THEN ' (Compra)' ELSE ' (Venta)' END
    );
  END LOOP;

  v_tipo_tx := CASE
    WHEN v_tiene_venta AND v_tiene_compra THEN 'mixta'
    WHEN v_tiene_compra THEN 'compra'
    ELSE 'venta'
  END;

  INSERT INTO public.transacciones (
    empresa_id, numero_secuencial, ticket, fecha, contraparte,
    usuario_id, operador_nombre, tipo, subtotal_usd, iva_usd,
    ganancia_usd, total_ventas_usd, total_compras_usd, total_movimiento_usd,
    tasa_bcv_aplicada, detalle, estado
  )
  VALUES (
    v_perfil.empresa_id, v_num, v_ticket, COALESCE(p_fecha, CURRENT_DATE), v_contraparte,
    v_uid, v_perfil.nombre, v_tipo_tx, v_total_subtotal, v_total_iva,
    v_total_ganancia, v_total_ventas, v_total_compras, v_total_movimiento,
    GREATEST(COALESCE(p_tasa_bcv, 0), 0), v_detalle, 'ACTIVA'
  )
  RETURNING * INTO v_tx;

  -- Segunda pasada: descontar/aumentar stock y registrar en Kardex inmutable
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_codigo := trim(COALESCE(v_item->>'codigo', ''));
    v_tipo_op := lower(trim(COALESCE(v_item->>'tipoOperacion', 'venta')));
    v_cantidad := (v_item->>'cantidad')::numeric;

    SELECT * INTO v_prod
    FROM public.productos
    WHERE empresa_id = v_perfil.empresa_id AND codigo = v_codigo AND activo = true
    FOR UPDATE;

    v_stock_anterior := v_prod.cantidad;
    IF v_tipo_op = 'venta' AND v_cantidad > v_stock_anterior THEN
      RAISE EXCEPTION 'Stock insuficiente para "%". Disponible: %.', v_prod.nombre, v_stock_anterior;
    END IF;
    v_stock_nuevo := CASE
      WHEN v_tipo_op = 'compra' THEN round(v_stock_anterior + v_cantidad, 3)
      ELSE round(GREATEST(v_stock_anterior - v_cantidad, 0), 3)
    END;

    v_precio := CASE WHEN v_tipo_op = 'compra' THEN v_prod.precio_compra_usd ELSE v_prod.precio_venta_usd END;

    UPDATE public.productos
    SET cantidad = v_stock_nuevo
    WHERE id = v_prod.id;

    INSERT INTO public.movimientos_inventario (
      empresa_id, producto_id, producto_codigo, producto_nombre,
      transaccion_id, tipo_movimiento, cantidad, stock_anterior, stock_nuevo,
      precio_unitario_usd, motivo, usuario_id
    )
    VALUES (
      v_perfil.empresa_id,
      v_prod.id,
      v_prod.codigo,
      v_prod.nombre,
      v_tx.id,
      CASE WHEN v_tipo_op = 'compra' THEN 'ENTRADA' ELSE 'SALIDA' END,
      v_cantidad,
      v_stock_anterior,
      v_stock_nuevo,
      v_precio,
      v_ticket || ' — ' || v_contraparte,
      v_uid
    );
  END LOOP;

  INSERT INTO public.bitacora_auditoria (empresa_id, usuario_id, accion, entidad, entidad_id, detalle)
  VALUES (
    v_perfil.empresa_id,
    v_uid,
    'PROCESAR_TRANSACCION',
    'transacciones',
    v_tx.id::text,
    jsonb_build_object('ticket', v_ticket, 'tipo', v_tipo_tx, 'total_usd', v_total_movimiento)
  );

  RETURN to_jsonb(v_tx);
END;
$$;

CREATE OR REPLACE FUNCTION public.anular_transaccion(
  p_transaccion_id uuid,
  p_motivo text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_empresa_id uuid := private.mi_empresa_id();
  v_tx public.transacciones%ROWTYPE;
  v_mov public.movimientos_inventario%ROWTYPE;
  v_prod public.productos%ROWTYPE;
  v_stock_anterior numeric(14, 3);
  v_stock_nuevo numeric(14, 3);
  v_motivo text := trim(COALESCE(p_motivo, ''));
BEGIN
  IF v_uid IS NULL OR NOT private.es_admin() THEN
    RAISE EXCEPTION 'Solo un administrador puede anular transacciones.';
  END IF;

  IF char_length(v_motivo) < 3 THEN
    RAISE EXCEPTION 'Indica el motivo de la anulación.';
  END IF;

  SELECT * INTO v_tx
  FROM public.transacciones
  WHERE id = p_transaccion_id AND empresa_id = v_empresa_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Transacción no encontrada.';
  END IF;

  IF v_tx.estado = 'ANULADA' THEN
    RAISE EXCEPTION 'Esta transacción ya fue anulada previamente.';
  END IF;

  -- Reversión exacta basada en Kardex
  FOR v_mov IN
    SELECT * FROM public.movimientos_inventario
    WHERE transaccion_id = v_tx.id AND tipo_movimiento IN ('ENTRADA', 'SALIDA')
  LOOP
    SELECT * INTO v_prod
    FROM public.productos
    WHERE id = v_mov.producto_id
    FOR UPDATE;

    IF FOUND THEN
      v_stock_anterior := v_prod.cantidad;
      v_stock_nuevo := CASE
        WHEN v_mov.tipo_movimiento = 'SALIDA' THEN round(v_stock_anterior + v_mov.cantidad, 3)
        ELSE round(GREATEST(v_stock_anterior - v_mov.cantidad, 0), 3)
      END;

      UPDATE public.productos
      SET cantidad = v_stock_nuevo
      WHERE id = v_prod.id;

      INSERT INTO public.movimientos_inventario (
        empresa_id, producto_id, producto_codigo, producto_nombre,
        transaccion_id, tipo_movimiento, cantidad, stock_anterior, stock_nuevo,
        precio_unitario_usd, motivo, usuario_id
      )
      VALUES (
        v_empresa_id, v_prod.id, v_prod.codigo, v_prod.nombre,
        v_tx.id, 'ANULACION', v_mov.cantidad, v_stock_anterior, v_stock_nuevo,
        v_mov.precio_unitario_usd, 'Anulación ' || v_tx.ticket || ': ' || v_motivo, v_uid
      );
    END IF;
  END LOOP;

  UPDATE public.transacciones
  SET estado = 'ANULADA',
      motivo_anulacion = v_motivo,
      anulada_por = v_uid,
      anulada_en = now()
  WHERE id = v_tx.id;

  INSERT INTO public.bitacora_auditoria (empresa_id, usuario_id, accion, entidad, entidad_id, detalle)
  VALUES (
    v_empresa_id,
    v_uid,
    'ANULAR_TRANSACCION',
    'transacciones',
    v_tx.id::text,
    jsonb_build_object('ticket', v_tx.ticket, 'motivo', v_motivo)
  );

  RETURN jsonb_build_object('ok', true, 'ticket', v_tx.ticket);
END;
$$;

CREATE OR REPLACE FUNCTION public.registrar_ajuste_stock(
  p_producto_id uuid,
  p_tipo_movimiento text,
  p_cantidad numeric,
  p_motivo text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_empresa_id uuid := private.mi_empresa_id();
  v_prod public.productos%ROWTYPE;
  v_tipo text := upper(trim(COALESCE(p_tipo_movimiento, '')));
  v_stock_anterior numeric(14, 3);
  v_stock_nuevo numeric(14, 3);
  v_motivo text := trim(COALESCE(p_motivo, ''));
BEGIN
  IF v_uid IS NULL OR NOT private.es_admin() THEN
    RAISE EXCEPTION 'Solo un administrador puede registrar ajustes de inventario.';
  END IF;

  IF v_tipo NOT IN ('ENTRADA', 'AJUSTE', 'MERMA') THEN
    RAISE EXCEPTION 'Tipo de movimiento inválido.';
  END IF;

  IF p_cantidad IS NULL OR p_cantidad < 0 THEN
    RAISE EXCEPTION 'La cantidad no puede ser negativa.';
  END IF;

  IF char_length(v_motivo) < 3 THEN
    RAISE EXCEPTION 'Indica el motivo del ajuste o merma.';
  END IF;

  SELECT * INTO v_prod
  FROM public.productos
  WHERE id = p_producto_id AND empresa_id = v_empresa_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Producto no encontrado.';
  END IF;

  v_stock_anterior := v_prod.cantidad;
  v_stock_nuevo := CASE
    WHEN v_tipo = 'ENTRADA' THEN round(v_stock_anterior + p_cantidad, 3)
    WHEN v_tipo = 'MERMA' THEN round(GREATEST(v_stock_anterior - p_cantidad, 0), 3)
    ELSE round(p_cantidad, 3)
  END;

  UPDATE public.productos SET cantidad = v_stock_nuevo WHERE id = v_prod.id;

  INSERT INTO public.movimientos_inventario (
    empresa_id, producto_id, producto_codigo, producto_nombre,
    tipo_movimiento, cantidad, stock_anterior, stock_nuevo,
    precio_unitario_usd, motivo, usuario_id
  )
  VALUES (
    v_empresa_id, v_prod.id, v_prod.codigo, v_prod.nombre,
    v_tipo, p_cantidad, v_stock_anterior, v_stock_nuevo,
    v_prod.precio_compra_usd, v_motivo, v_uid
  );

  INSERT INTO public.bitacora_auditoria (empresa_id, usuario_id, accion, entidad, entidad_id, detalle)
  VALUES (
    v_empresa_id,
    v_uid,
    'AJUSTE_STOCK',
    'productos',
    v_prod.id::text,
    jsonb_build_object('tipo', v_tipo, 'anterior', v_stock_anterior, 'nuevo', v_stock_nuevo, 'motivo', v_motivo)
  );

  RETURN jsonb_build_object('ok', true, 'stock_nuevo', v_stock_nuevo);
END;
$$;

-- Limpieza idempotente de funciones migradas desde public a private
DROP FUNCTION IF EXISTS public.es_admin();
DROP FUNCTION IF EXISTS public.mi_rol();
DROP FUNCTION IF EXISTS public.mi_empresa_id();
DROP FUNCTION IF EXISTS public.fn_actualizar_timestamp();

-- 8. Permisos finales estrictos: bloqueo total a anon/PUBLIC y permisos explícitos a authenticated
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private FROM anon, PUBLIC, authenticated;

-- Revocar permiso EXECUTE accidental en la función interna de Supabase (si existe en el proyecto)
DO $$
BEGIN
  IF to_regprocedure('public.rls_auto_enable()') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated';
  END IF;
END;
$$;

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Helpers internos de RLS (esquema private no expuesto por PostgREST)
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.mi_empresa_id() TO authenticated;
GRANT EXECUTE ON FUNCTION private.mi_rol() TO authenticated;
GRANT EXECUTE ON FUNCTION private.es_admin() TO authenticated;

-- RPCs públicos: otorgar EXECUTE de forma explícita únicamente a los endpoints del sistema
GRANT EXECUTE ON FUNCTION public.vincular_invitacion_pendiente() TO authenticated;
GRANT EXECUTE ON FUNCTION public.completar_onboarding_negocio(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.desactivar_operador(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.procesar_transaccion_atomica(date, text, numeric, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.anular_transaccion(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.registrar_ajuste_stock(uuid, text, numeric, text) TO authenticated;
