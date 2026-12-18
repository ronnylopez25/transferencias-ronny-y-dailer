-- ============================================================================
-- TRANSFERENCIAS RONNY Y DAILER (BRASIL ⇄ VENEZUELA)
-- Esquema completo de Supabase: Tablas, Datos Iniciales, Storage y RLS Estricto
-- Instrucciones: Pega todo este archivo en el SQL Editor de Supabase y pulsa RUN.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. CONFIGURACIÓN GENERAL Y TASAS OPERATIVAS (Lectura pública / Escritura Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  tasa_br_ve numeric(12, 4) NOT NULL DEFAULT 175.0000,
  tasa_ve_br numeric(12, 4) NOT NULL DEFAULT 215.0000,
  auto_rate_enabled boolean NOT NULL DEFAULT false,
  target_margin_pct numeric(6, 2) NOT NULL DEFAULT 10.00,
  p2p_spread_pct numeric(6, 2) NOT NULL DEFAULT 1.50,
  is_open boolean NOT NULL DEFAULT true,
  banner_enabled boolean NOT NULL DEFAULT false,
  banner_text_es text NOT NULL DEFAULT '',
  banner_text_pt text NOT NULL DEFAULT '',
  min_amount_brl numeric(10, 2) NOT NULL DEFAULT 5.00,
  schedule_es text NOT NULL DEFAULT 'Todos los días (Lunes a Domingo)',
  schedule_pt text NOT NULL DEFAULT 'Todos os dias (Segunda a Domingo)',
  delivery_time_es text NOT NULL DEFAULT '5 a 15 minutos',
  delivery_time_pt text NOT NULL DEFAULT '5 a 15 minutos',
  whatsapp_ronny text NOT NULL DEFAULT '584142047037',
  whatsapp_dailer text NOT NULL DEFAULT '559581047435',
  whatsapp_group_url text NOT NULL DEFAULT '',
  instagram_url text NOT NULL DEFAULT 'https://www.instagram.com/ronny.lopez.5201/',
  facebook_url text NOT NULL DEFAULT 'https://www.facebook.com/profile.php?id=61593571703663',
  logo_mode text NOT NULL DEFAULT 'auto' CHECK (logo_mode IN ('auto', 'manual')),
  pinned_logo_month integer NOT NULL DEFAULT 12 CHECK (pinned_logo_month BETWEEN 1 AND 12),
  seasonal_effects_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.site_settings (
  id, tasa_br_ve, tasa_ve_br, is_open, min_amount_brl, logo_mode, pinned_logo_month, seasonal_effects_enabled
) VALUES (
  1, 175.0000, 215.0000, true, 5.00, 'auto', 12, true
)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. GESTOR DE LOGOS POR LOS 12 MESES DEL AÑO (Lectura pública / Escritura Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.monthly_logos (
  month integer PRIMARY KEY CHECK (month BETWEEN 1 AND 12),
  logo_url text NOT NULL DEFAULT '',
  label_es text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.monthly_logos (month, logo_url, label_es) VALUES
  (1,  '', 'Enero'),
  (2,  '', 'Febrero'),
  (3,  '', 'Marzo'),
  (4,  '', 'Abril'),
  (5,  '', 'Mayo'),
  (6,  '', 'Junio'),
  (7,  '', 'Julio'),
  (8,  '', 'Agosto'),
  (9,  '', 'Septiembre'),
  (10, '', 'Octubre'),
  (11, '', 'Noviembre'),
  (12, '/media/logo-diciembre.jpg', 'Diciembre')
ON CONFLICT (month) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. GALERÍA DE COMPROBANTES EXITOSOS (Lectura pública / Escritura Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'Transferencia verificada',
  route text NOT NULL DEFAULT 'BR_VE' CHECK (route IN ('BR_VE', 'VE_BR')),
  amount_label text NOT NULL DEFAULT '',
  delivery_minutes integer NOT NULL DEFAULT 8,
  image_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 4. BÓVEDA PRIVADA DE DATOS DE COBRO (100% PRIVADA — SOLO AUTENTICADOS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_vault (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL DEFAULT 'PIX' CHECK (category IN ('PIX', 'PAGO_MOVIL', 'TRANSFERENCIA', 'OTRO')),
  label text NOT NULL,
  bank_name text NOT NULL DEFAULT '',
  holder_name text NOT NULL DEFAULT '',
  key_or_phone text NOT NULL DEFAULT '',
  document_id text NOT NULL DEFAULT '',
  formatted_message text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 5. SEGURIDAD RLS (ROW LEVEL SECURITY) ESTRICTA
-- ----------------------------------------------------------------------------
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_logos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_vault ENABLE ROW LEVEL SECURITY;

-- Bloquear explícitamente cualquier privilegio anónimo sobre la bóveda privada
REVOKE ALL ON public.payment_vault FROM anon;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT SELECT ON public.monthly_logos TO anon, authenticated;
GRANT SELECT ON public.receipts TO anon, authenticated;
GRANT ALL ON public.site_settings TO authenticated;
GRANT ALL ON public.monthly_logos TO authenticated;
GRANT ALL ON public.receipts TO authenticated;
GRANT ALL ON public.payment_vault TO authenticated;

-- Políticas site_settings
DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated write site_settings" ON public.site_settings;
CREATE POLICY "Authenticated write site_settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Políticas monthly_logos
DROP POLICY IF EXISTS "Public read monthly_logos" ON public.monthly_logos;
CREATE POLICY "Public read monthly_logos"
  ON public.monthly_logos FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated write monthly_logos" ON public.monthly_logos;
CREATE POLICY "Authenticated write monthly_logos"
  ON public.monthly_logos FOR ALL
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Políticas receipts
DROP POLICY IF EXISTS "Public read receipts" ON public.receipts;
CREATE POLICY "Public read receipts"
  ON public.receipts FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated write receipts" ON public.receipts;
CREATE POLICY "Authenticated write receipts"
  ON public.receipts FOR ALL
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Políticas payment_vault (SOLO AUTENTICADOS: lectura y escritura blindadas)
DROP POLICY IF EXISTS "Authenticated only payment_vault" ON public.payment_vault;
CREATE POLICY "Authenticated only payment_vault"
  ON public.payment_vault FOR ALL
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- ----------------------------------------------------------------------------
-- 6. SUPABASE STORAGE BUCKETS (logos y receipts)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('logos', 'logos', true),
  ('receipts', 'receipts', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read logos and receipts storage" ON storage.objects;
CREATE POLICY "Public read logos and receipts storage"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('logos', 'receipts'));

DROP POLICY IF EXISTS "Authenticated upload logos and receipts storage" ON storage.objects;
CREATE POLICY "Authenticated upload logos and receipts storage"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id IN ('logos', 'receipts') AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated update logos and receipts storage" ON storage.objects;
CREATE POLICY "Authenticated update logos and receipts storage"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id IN ('logos', 'receipts') AND auth.uid() IS NOT NULL)
  WITH CHECK (bucket_id IN ('logos', 'receipts') AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated delete logos and receipts storage" ON storage.objects;
CREATE POLICY "Authenticated delete logos and receipts storage"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id IN ('logos', 'receipts') AND auth.uid() IS NOT NULL);
