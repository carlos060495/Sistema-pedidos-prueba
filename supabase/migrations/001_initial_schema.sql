-- =============================================
-- Sistema de Pedidos — Esquema Inicial
-- Ejecutar en Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── USERS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  username    VARCHAR(50)  UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,           -- bcrypt hash
  role        VARCHAR(20)  NOT NULL CHECK (role IN ('admin','facturador','repartidor','usuario')),
  activo      BOOLEAN      NOT NULL DEFAULT TRUE,
  nombre      VARCHAR(100),
  identificacion VARCHAR(50),
  telefono    VARCHAR(20),
  direccion_facturacion TEXT,
  direccion_entrega     TEXT,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─── PRODUCTS ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id                SERIAL PRIMARY KEY,
  descripcion       TEXT    NOT NULL,
  precio_venta      FLOAT   NOT NULL,
  precio_costo      FLOAT   NOT NULL DEFAULT 0,
  imagen_url        TEXT,                       -- Supabase Storage URL
  activo            BOOLEAN NOT NULL DEFAULT TRUE,
  stock             INT     NOT NULL DEFAULT 0, -- cajas / kg (bulk unit)
  stock_minimo      INT     NOT NULL DEFAULT 5,
  stock_unidades    INT     NOT NULL DEFAULT 0, -- loose units
  stock_kg          FLOAT   NOT NULL DEFAULT 0, -- loose kg
  tipo_medida       VARCHAR(10) NOT NULL DEFAULT 'unidad' CHECK (tipo_medida IN ('kg','unidad','kg_caja')),
  unidades_por_caja INT,                        -- NULL for kg products
  kgs_por_caja      FLOAT,                      -- kg per box for kg_caja products
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ORDERS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id              SERIAL PRIMARY KEY,
  user_id         INT     NOT NULL REFERENCES users(id),
  repartidor_id   INT     REFERENCES users(id),
  status          VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                    CHECK (status IN ('pendiente','preparando','en reparto','completado','cancelado')),
  total_pedido    FLOAT   NOT NULL DEFAULT 0,
  nota_cierre     TEXT,                         -- required when completing
  fecha           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ORDER ITEMS ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id                SERIAL PRIMARY KEY,
  order_id          INT    NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id        INT    NOT NULL REFERENCES products(id),
  cantidad          INT    NOT NULL,
  precio_unitario   FLOAT  NOT NULL,  -- snapshot of precio_venta at time of order
  costo_unitario    FLOAT  NOT NULL DEFAULT 0,
  presentacion      VARCHAR(10) NOT NULL DEFAULT 'unidad'
                      CHECK (presentacion IN ('kg','unidad','caja'))
);

-- ─── LOGIN ATTEMPTS ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS login_attempts (
  id           SERIAL PRIMARY KEY,
  username     VARCHAR(50) NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_username ON login_attempts(username);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- ─── ROW LEVEL SECURITY ────────────────────────────────────────────────────
-- We handle auth manually via JWT cookies, so RLS is disabled.
-- Enable if you switch to Supabase Auth.
ALTER TABLE users         DISABLE ROW LEVEL SECURITY;
ALTER TABLE products      DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders        DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items   DISABLE ROW LEVEL SECURITY;
ALTER TABLE login_attempts DISABLE ROW LEVEL SECURITY;

-- ─── DEFAULT ADMIN ─────────────────────────────────────────────────────────
-- Run after setting ADMIN_PASSWORD in env. Or create via the app's first-run logic.
-- INSERT INTO users (username, password, role)
-- VALUES ('admin', '<bcrypt-hash>', 'admin')
-- ON CONFLICT (username) DO NOTHING;
