-- Pearlshore Academy: student profile permission correction
-- Run this in Supabase SQL Editor on the LIVE project.
-- Students can read their own profile, but only an administrator can insert/update
-- profile rows through the client. The auth signup trigger remains responsible
-- for creating new profiles using its SECURITY DEFINER function.

begin;

drop policy if exists "students can insert own profile"
  on public.academy_student_profiles;
drop policy if exists "students can update own profile"
  on public.academy_student_profiles;
drop policy if exists "admins can insert student profiles"
  on public.academy_student_profiles;
drop policy if exists "admins can update student profiles"
  on public.academy_student_profiles;

create policy "admins can insert student profiles"
  on public.academy_student_profiles
  for insert
  to authenticated
  with check (public.is_academy_admin());

create policy "admins can update student profiles"
  on public.academy_student_profiles
  for update
  to authenticated
  using (public.is_academy_admin())
  with check (public.is_academy_admin());

-- Keep the existing SELECT policy that lets students read their own profile
-- and administrators read all profiles. Do not add a student UPDATE policy.

commit;

-- Verification: this should return only the SELECT policy and the two admin policies.
select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'academy_student_profiles'
order by cmd, policyname;
