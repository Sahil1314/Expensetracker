/*
# [Final Schema Cleanup and Setup]
This script provides a definitive and idempotent setup for your database. It will first remove any existing 'expenses' table and 'bill_images' storage configurations to ensure a clean state, then recreate them with the correct structure and security policies.

## Query Description: [This script will reset the application's data. It first drops the existing 'expenses' table and related security policies, which will permanently delete all stored expense records. It then recreates these components with the correct security policies. A backup is strongly recommended if you have important data you wish to preserve.]

## Metadata:
- Schema-Category: "Dangerous"
- Impact-Level: "High"
- Requires-Backup: true
- Reversible: false

## Structure Details:
- Drops and recreates table: `public.expenses`
- Creates storage bucket if not exists: `bill_images`
- Drops and recreates RLS policies on `public.expenses` and `storage.objects`.

## Security Implications:
- RLS Status: Enabled on `public.expenses` and `storage.objects`.
- Policy Changes: Yes. Policies are dropped and recreated to ensure users can only access their own data.
- Auth Requirements: Policies rely on `auth.uid()`.

## Performance Impact:
- Indexes: Creates a primary key and foreign key index on `expenses`.
- Triggers: No triggers are used.
- Estimated Impact: Minimal performance impact for typical usage.
*/

-- Step 1: Clean up old objects if they exist to ensure a clean slate.

-- Drop policies on expenses table first
DROP POLICY IF EXISTS "Users can view their own expenses" ON public.expenses;
DROP POLICY IF EXISTS "Users can insert their own expenses" ON public.expenses;
DROP POLICY IF EXISTS "Users can update their own expenses" ON public.expenses;
DROP POLICY IF EXISTS "Users can delete their own expenses" ON public.expenses;

-- Drop the expenses table
DROP TABLE IF EXISTS public.expenses;

-- Drop policies on storage bucket
DROP POLICY IF EXISTS "Users can view their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;

-- Step 2: Create the expenses table
CREATE TABLE public.expenses (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now(),
    title text NOT NULL,
    description text,
    amount numeric NOT NULL,
    category text NOT NULL DEFAULT 'Other'::text,
    date timestamp with time zone NOT NULL,
    image_url text,
    CONSTRAINT expenses_pkey PRIMARY KEY (id),
    CONSTRAINT expenses_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Add comments to the table and columns
COMMENT ON TABLE public.expenses IS 'Stores expense records for users.';
COMMENT ON COLUMN public.expenses.user_id IS 'Links to the authenticated user.';

-- Step 3: Enable Row Level Security on the new table
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- Step 4: Create RLS policies for the expenses table
CREATE POLICY "Users can view their own expenses"
ON public.expenses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own expenses"
ON public.expenses FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expenses"
ON public.expenses FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expenses"
ON public.expenses FOR DELETE
USING (auth.uid() = user_id);

-- Step 5: Create Storage Bucket for Bill Images if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('bill_images', 'bill_images', false, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Step 6: Create RLS policies for the storage bucket
CREATE POLICY "Users can view their own images"
ON storage.objects FOR SELECT
USING (bucket_id = 'bill_images' AND auth.uid() = (storage.foldername(name))[1]::uuid);

CREATE POLICY "Users can upload their own images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'bill_images' AND auth.uid() = (storage.foldername(name))[1]::uuid);

CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'bill_images' AND auth.uid() = (storage.foldername(name))[1]::uuid);

CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
USING (bucket_id = 'bill_images' AND auth.uid() = (storage.foldername(name))[1]::uuid);
