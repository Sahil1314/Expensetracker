/*
# [Function Security Hardening]
This migration secures the `handle_new_user` function by explicitly setting its `search_path`. This resolves the "Function Search Path Mutable" security warning by preventing potential search path hijacking attacks.

## Query Description: This operation alters an existing database function to enhance security. It is a safe, non-destructive change that has no impact on existing data.

## Metadata:
- Schema-Category: "Safe"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Function: `public.handle_new_user()`

## Security Implications:
- RLS Status: Not Applicable
- Policy Changes: No
- Auth Requirements: Alters a function related to `auth.users`.

## Performance Impact:
- Indexes: None
- Triggers: The trigger that uses this function is unaffected.
- Estimated Impact: Negligible performance impact.
*/

ALTER FUNCTION public.handle_new_user()
SET search_path = public;
