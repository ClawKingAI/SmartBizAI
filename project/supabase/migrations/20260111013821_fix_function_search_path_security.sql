/*
  # Fix Function Search Path Security Vulnerabilities
  
  ## Security Issue
  Three database functions have mutable search_path, creating a privilege escalation risk.
  An attacker could create malicious functions in a different schema that get executed
  instead of the intended functions.
  
  ## Changes Made
  1. **update_updated_at_column**
     - Added `SET search_path = ''` to prevent search path manipulation
     - Forces function to use fully qualified names
  
  2. **update_business_profiles_updated_at**
     - Added `SET search_path = ''` to prevent search path manipulation
     - Forces function to use fully qualified names
  
  3. **handle_new_user** (CRITICAL - SECURITY DEFINER)
     - Added `SET search_path = ''` to prevent privilege escalation
     - This function runs with elevated privileges, making this fix essential
     - Forces explicit schema references for all database objects
  
  ## Security Impact
  - **Before**: Attacker could hijack function execution by manipulating search_path
  - **After**: Functions only use explicitly qualified object names, eliminating hijack risk
  
  ## Risk Level: HIGH (especially for handle_new_user with SECURITY DEFINER)
*/

-- Fix update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Fix update_business_profiles_updated_at function
CREATE OR REPLACE FUNCTION public.update_business_profiles_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Fix handle_new_user function (CRITICAL - has SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$function$;

-- Verify the fixes by checking function properties
DO $$
DECLARE
  fixed_count INTEGER;
BEGIN
  SELECT COUNT(*)
  INTO fixed_count
  FROM pg_proc p
  JOIN pg_namespace n ON p.pronamespace = n.oid
  WHERE n.nspname = 'public'
  AND p.proname IN ('update_updated_at_column', 'update_business_profiles_updated_at', 'handle_new_user')
  AND p.proconfig IS NOT NULL
  AND 'search_path=' = ANY(p.proconfig);
  
  IF fixed_count = 3 THEN
    RAISE NOTICE 'SUCCESS: All 3 functions now have secure search_path configuration';
  ELSE
    RAISE WARNING 'WARNING: Only % of 3 functions have been secured', fixed_count;
  END IF;
END $$;
