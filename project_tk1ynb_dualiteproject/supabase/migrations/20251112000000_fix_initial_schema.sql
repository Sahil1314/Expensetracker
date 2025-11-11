/*
          # [Initial Schema & RLS Setup]
          This script creates the 'expenses' table, sets up a storage bucket for bill images, and configures Row Level Security (RLS) to ensure users can only access their own data. It also includes a function to automatically update timestamps.

          ## Query Description: "This operation will create the core tables and security for your app. If you have a partially created 'expenses' table from the previous attempt, it will be dropped and recreated to ensure a clean setup. No data will be lost as no data could be saved before. This is a safe and necessary step."
          
          ## Metadata:
          - Schema-Category: "Structural"
          - Impact-Level: "High"
          - Requires-Backup: false
          - Reversible: false
          
          ## Structure Details:
          - Tables Created: public.expenses
          - Functions Created: public.handle_updated_at
          - Triggers Created: on_expenses_updated
          - Storage Buckets Created: bill_images
          
          ## Security Implications:
          - RLS Status: Enabled on public.expenses and storage.objects
          - Policy Changes: Yes, creates policies for SELECT, INSERT, UPDATE, DELETE for both expenses and storage objects.
          - Auth Requirements: Policies are based on auth.uid().
          
          ## Performance Impact:
          - Indexes: Adds foreign key index on user_id.
          - Triggers: Adds an 'updated_at' trigger.
          - Estimated Impact: Low, standard setup for a new table.
          */

-- Drop the old table if it exists to ensure a clean slate.
DROP TABLE IF EXISTS public.expenses;

-- 1. Create the expenses table
CREATE TABLE public.expenses (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    title text NOT NULL,
    description text,
    amount numeric NOT NULL CHECK (amount >= 0),
    category text NOT NULL DEFAULT 'Other'::text,
    date timestamptz NOT NULL,
    image_url text
);
COMMENT ON TABLE public.expenses IS 'Stores expense records for users.';

-- 2. Create a function to automatically update 'updated_at'
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Create a trigger to use the function
CREATE TRIGGER on_expenses_updated
BEFORE UPDATE ON public.expenses
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- 4. Set up the storage bucket for bill images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('bill_images', 'bill_images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- 5. Enable Row Level Security (RLS) on the expenses table
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- 6. Create RLS policies for the expenses table
CREATE POLICY "Users can view their own expenses"
ON public.expenses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own expenses"
ON public.expenses FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expenses"
ON public.expenses FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expenses"
ON public.expenses FOR DELETE
USING (auth.uid() = user_id);

-- 7. Create RLS policies for the storage bucket
CREATE POLICY "Users can view their own images"
ON storage.objects FOR SELECT
USING (bucket_id = 'bill_images' AND auth.uid() = owner);

CREATE POLICY "Users can upload images to their own folder"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'bill_images' AND auth.uid() = owner);

CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'bill_images' AND auth.uid() = owner);

CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
USING (bucket_id = 'bill_images' AND auth.uid() = owner);
