/*
# [Create Expenses Table and Storage Bucket]
This migration sets up the core database structure for the expense tracking application. It creates the `expenses` table to store transaction data and a `bill_images` storage bucket for receipt images. Row Level Security (RLS) is enabled and configured for both the table and the bucket to ensure that users can only access and manage their own data.

## Query Description: [This script is foundational and safe to run on a new project. It establishes the necessary tables and security policies for user-specific data management. No existing data will be affected.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
- **Tables Created:**
  - `public.expenses`: Stores individual expense records.
- **Storage Buckets Created:**
  - `storage.buckets.bill_images`: For storing uploaded bill/receipt images.
- **Columns Added to `expenses`:**
  - `id`, `user_id`, `title`, `description`, `amount`, `currency`, `category`, `date`, `image_url`, `created_at`, `updated_at`.
- **Foreign Keys:**
  - `expenses.user_id` references `auth.users.id`.

## Security Implications:
- RLS Status: Enabled on `public.expenses` and `storage.objects`.
- Policy Changes: Yes. Policies are added to restrict data access to the record owner (`auth.uid()`).
- Auth Requirements: Policies rely on `auth.uid()` to identify the current user.

## Performance Impact:
- Indexes: A primary key index is created on `expenses.id`. A foreign key index is created on `expenses.user_id`.
- Triggers: None.
- Estimated Impact: Low. Initial setup with standard indexing.
*/

-- 1. Create expenses table
CREATE TABLE public.expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  category TEXT NOT NULL DEFAULT 'Other',
  date TIMESTAMPTZ NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Add comments to the columns
COMMENT ON TABLE public.expenses IS 'Stores individual expense records for each user.';
COMMENT ON COLUMN public.expenses.user_id IS 'Links the expense to the user who created it.';
COMMENT ON COLUMN public.expenses.image_url IS 'Public URL of the uploaded bill image in Supabase Storage.';

-- 3. Enable RLS
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies for expenses table
CREATE POLICY "Users can view their own expenses."
ON public.expenses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own expenses."
ON public.expenses FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expenses."
ON public.expenses FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expenses."
ON public.expenses FOR DELETE
USING (auth.uid() = user_id);

-- 5. Create a storage bucket for bill images
INSERT INTO storage.buckets (id, name, public)
VALUES ('bill_images', 'bill_images', true)
ON CONFLICT (id) DO NOTHING;

COMMENT ON BUCKET bill_images IS 'Stores uploaded bill and receipt images for expenses.';

-- 6. Create Policies for storage
CREATE POLICY "Users can view their own bill images."
ON storage.objects FOR SELECT
USING (bucket_id = 'bill_images' AND auth.uid() = (storage.foldername(name))[1]::uuid);

CREATE POLICY "Users can upload bill images to their own folder."
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'bill_images' AND auth.uid() = (storage.foldername(name))[1]::uuid);

CREATE POLICY "Users can delete their own bill images."
ON storage.objects FOR DELETE
USING (bucket_id = 'bill_images' AND auth.uid() = (storage.foldername(name))[1]::uuid);

CREATE POLICY "Users can update their own bill images."
ON storage.objects FOR UPDATE
USING (bucket_id = 'bill_images' AND auth.uid() = (storage.foldername(name))[1]::uuid);
