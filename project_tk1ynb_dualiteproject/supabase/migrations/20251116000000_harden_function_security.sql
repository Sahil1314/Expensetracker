/*
# [Security Hardening] Set Function Search Path
This script hardens the security of the `handle_new_user` function by explicitly setting its `search_path`. This mitigates the "[WARN] Function Search Path Mutable" advisory by preventing potential hijacking of the function's execution context.

## Query Description: 
This operation modifies the configuration of an existing database function. It is a safe, non-destructive change that improves security. It does not affect any user data.

## Metadata:
- Schema-Category: ["Safe", "Security"]
- Impact-Level: ["Low"]
- Requires-Backup: false
- Reversible: true (by unsetting the search_path)

## Structure Details:
- Modifies function: `public.handle_new_user()`

## Security Implications:
- RLS Status: Not applicable
- Policy Changes: No
- Auth Requirements: No
- Mitigates: Function search path vulnerability.

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible.
*/

ALTER FUNCTION public.handle_new_user() SET search_path = 'public';
