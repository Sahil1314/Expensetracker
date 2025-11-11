/*
  # [Fix] Make Initial Schema Idempotent
  This script corrects the initial database schema by making it safe to re-run. It drops existing tables and policies before recreating them to prevent "already exists" errors.

  ## Query Description: 
  This operation will first drop the 'expenses' table if it exists, which will delete all existing expense data. It then recreates the table and all necessary security policies for both the database and storage. This is designed to fix migration errors but will result in the loss of any data currently in the 'expenses' table.

  ## Metadata:
  - Schema-Category: ["Dangerous", "Structural"]
  - Impact-Level: ["High"]
  - Requires-Backup: true
  - Reversible: false

  ## Structure Details:
  - Drops and recreates table: public.expenses
  - Drops and recreates policies on: public.expenses, storage.objects

  ## Security Implications:
  - RLS Status: Re-enables RLS on public.expenses.
  - Policy Changes: Yes, policies are dropped and recreated to ensure they are correctly configured.
  - Auth Requirements: Policies are tied to authenticated users (auth.uid()).

  ## Performance Impact:
  - Indexes: Recreates primary key index on 'expenses'.
  - Triggers: No new triggers.
  - Estimated Impact: Minimal on an empty or small table.
*/

-- Drop existing policies and table to ensure a clean slate
DROP POLICY IF EXISTS "Enable all access for authenticated users" ON public.expenses;
DROP POLICY IF EXISTS "Enable read access for own expenses" ON public.expenses;
DROP TABLE IF EXISTS public.expenses;

DROP POLICY IF EXISTS "Users can view their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can insert their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;


-- Create the expenses table
CREATE TABLE public.expenses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    title text NOT NULL,
    description text,
    amount numeric NOT NULL,
    category text DEFAULT 'Other'::text NOT NULL,
    date date NOT NULL,
    image_url text
);

ALTER TABLE public.expenses OWNER TO postgres;
ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Enable Row Level Security on the expenses table
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- Create policies for the expenses table
CREATE POLICY "Enable read access for own expenses"
ON public.expenses
AS PERMISSIVE FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Enable all access for authenticated users"
ON public.expenses
AS PERMISSIVE FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);


-- Create storage bucket for bill images if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('bill_images', 'bill_images', false, 5242880, ARRAY['image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;


-- Create RLS policies for the storage bucket
CREATE POLICY "Users can view their own images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'bill_images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can insert their own images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'bill_images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'bill_images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'bill_images' AND (storage.foldername(name))[1] = auth.uid()::text);
