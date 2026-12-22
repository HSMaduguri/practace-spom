-- Auto-create student profile row on auth.users signup and harden function/table grants

-- 1. Non-exposed private schema for SECURITY DEFINER auth trigger
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to supabase_auth_admin;

-- 2. Idempotent trigger function that safely truncates metadata to match CHECK constraints
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_display_name text;
  v_photo_url text;
begin
  v_email := left(coalesce(new.email, ''), 254);
  v_display_name := left(
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      ''
    ),
    120
  );
  v_photo_url := left(
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'avatar_url'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'picture'), ''),
      ''
    ),
    2048
  );

  insert into public.profiles (id, email, display_name, photo_url)
  values (new.id, v_email, v_display_name, v_photo_url)
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;
grant execute on function private.handle_new_user() to supabase_auth_admin;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- 3. Tighten execute grants on public trigger helper functions (remove public/anon)
revoke execute on function public.enforce_profile_timestamps() from public, anon;
revoke execute on function public.enforce_progress_timestamps() from public, anon;
grant execute on function public.enforce_profile_timestamps() to authenticated, service_role;
grant execute on function public.enforce_progress_timestamps() to authenticated, service_role;

-- 4. Re-assert explicit least-privilege Data API grants
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.user_progress from anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update on table public.user_progress to authenticated;

-- 5. Backfill any auth.users missing a profile row (idempotent)
insert into public.profiles (id, email, display_name, photo_url)
select
  u.id,
  left(coalesce(u.email, ''), 254),
  left(
    coalesce(
      nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''),
      ''
    ),
    120
  ),
  left(
    coalesce(
      nullif(btrim(u.raw_user_meta_data ->> 'avatar_url'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'picture'), ''),
      ''
    ),
    2048
  )
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;
