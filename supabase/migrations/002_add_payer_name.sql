ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS payer_name TEXT;
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS split_names JSONB DEFAULT '[]'::jsonb;
