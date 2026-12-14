-- Pearlshore Academy: secure provisioning for newly registered student accounts.
-- Run this in Supabase SQL Editor AFTER confirming the profile table and
-- administrator function are present.

-- 1. Allow the trusted auth.users provisioning trigger to INSERT a profile.
-- Authenticated students still cannot INSERT through the REST API because
-- the table's INSERT RLS policy remains administrator-only.
CREATE OR REPLACE FUNCTION public.prevent_student_profile_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Permit trusted signup provisioning (auth.uid() may be NULL in the
        -- GoTrue database trigger), a user's own profile insert if the
        -- database context supplies that user's UID, or an administrator.
        IF auth.uid() IS NULL
           OR NEW.user_id = (SELECT auth.uid())
           OR (SELECT public.is_current_user_admin()) THEN
            RETURN NEW;
        END IF;

        RAISE EXCEPTION 'Only secure account provisioning or an administrator can create student profiles.';
    END IF;

    IF TG_OP = 'UPDATE' THEN
        IF (SELECT public.is_current_user_admin()) THEN
            RETURN NEW;
        END IF;

        RAISE EXCEPTION 'Only administrators can edit student names and classes.';
    END IF;

    IF TG_OP = 'DELETE' THEN
        IF (SELECT public.is_current_user_admin()) THEN
            RETURN OLD;
        END IF;

        RAISE EXCEPTION 'Only administrators can delete student profiles.';
    END IF;

    RAISE EXCEPTION 'Unsupported operation on student profiles.';
END;
$$;

REVOKE ALL
ON FUNCTION public.prevent_student_profile_changes()
FROM PUBLIC, anon, authenticated;

-- 2. Provision a student role and profile whenever Supabase Auth creates a user.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_full_name text;
    v_class_level text;
BEGIN
    v_full_name := NULLIF(
        BTRIM(COALESCE(
            NEW.raw_user_meta_data ->> 'full_name',
            NEW.raw_user_meta_data ->> 'name',
            ''
        )),
        ''
    );

    v_class_level := NULLIF(
        BTRIM(COALESCE(NEW.raw_user_meta_data ->> 'class_level', '')),
        ''
    );

    -- Preserve any existing administrator role; never promote from browser input.
    IF NOT EXISTS (
        SELECT 1
        FROM public.user_roles AS r
        WHERE r.user_id = NEW.id
    ) THEN
        INSERT INTO public.user_roles (user_id, role)
        VALUES (NEW.id, 'student');
    END IF;

    -- Create the student profile once. Existing admin-managed profile data
    -- is never overwritten by signup metadata.
    IF NOT EXISTS (
        SELECT 1
        FROM public.academy_student_profiles AS p
        WHERE p.user_id = NEW.id
    ) THEN
        INSERT INTO public.academy_student_profiles (
            user_id,
            full_name,
            class_level
        )
        VALUES (
            NEW.id,
            COALESCE(v_full_name, 'Student'),
            COALESCE(v_class_level, 'Pending')
        );
    END IF;

    RETURN NEW;
END;
$$;

REVOKE ALL
ON FUNCTION public.handle_new_auth_user()
FROM PUBLIC, anon, authenticated;

-- 3. Attach the provisioning function to Supabase Auth.
DROP TRIGGER IF EXISTS on_auth_user_created_pearlshore
ON auth.users;

CREATE TRIGGER on_auth_user_created_pearlshore
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_auth_user();
