ALTER TABLE public.commercial_zones
  ADD COLUMN IF NOT EXISTS color text,
  ADD COLUMN IF NOT EXISTS center_province_id text REFERENCES public.provinces(id) ON DELETE SET NULL;
ALTER TABLE public.commercial_zones
  ADD CONSTRAINT commercial_zones_color_hex CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$');