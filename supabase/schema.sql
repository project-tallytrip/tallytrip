-- TallyTrip Supabase schema
-- Run this entire file once in Supabase Dashboard → SQL Editor.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  currency text not null default 'EUR' check (char_length(currency) = 3),
  start_date date,
  end_date date,
  invite_code text not null unique default upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 8)),
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.trip_members (
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete restrict,
  paid_by uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(title) between 1 and 160),
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'EUR' check (char_length(currency) = 3),
  category text not null default 'Other',
  payment_date date not null default current_date,
  payment_time time,
  place text,
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  receipt_path text,
  split_method text not null default 'equal' check (split_method in ('equal', 'custom', 'percentage', 'shares')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expense_splits (
  expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  amount numeric(14,2) not null check (amount >= 0),
  primary key (expense_id, user_id)
);

create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  from_user uuid not null references public.profiles(id) on delete restrict,
  to_user uuid not null references public.profiles(id) on delete restrict,
  amount numeric(14,2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  marked_paid_at timestamptz,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  check (from_user <> to_user)
);

create index trip_members_user_idx on public.trip_members(user_id);
create index expenses_trip_date_idx on public.expenses(trip_id, payment_date desc, created_at desc);
create index expenses_paid_by_idx on public.expenses(paid_by);
create index expense_splits_user_idx on public.expense_splits(user_id);
create index settlements_trip_idx on public.settlements(trip_id, status);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger trips_updated_at before update on public.trips for each row execute function public.set_updated_at();
create trigger expenses_updated_at before update on public.expenses for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.add_trip_creator()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.trip_members (trip_id, user_id, role) values (new.id, new.created_by, 'admin');
  return new;
end;
$$;

create trigger on_trip_created after insert on public.trips for each row execute function public.add_trip_creator();

create or replace function public.is_trip_member(target_trip uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.trip_members
    where trip_id = target_trip and user_id = auth.uid()
  );
$$;

create or replace function public.is_trip_admin(target_trip uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.trip_members
    where trip_id = target_trip and user_id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_user_in_trip(target_user uuid, target_trip uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.trip_members
    where trip_id = target_trip and user_id = target_user
  );
$$;

create or replace function public.join_trip(code_input text)
returns uuid language plpgsql security definer set search_path = public as $$
declare target_trip uuid;
begin
  select id into target_trip from public.trips where invite_code = upper(trim(code_input));
  if target_trip is null then raise exception 'Invalid trip invite code'; end if;
  insert into public.trip_members (trip_id, user_id, role)
  values (target_trip, auth.uid(), 'member')
  on conflict (trip_id, user_id) do nothing;
  return target_trip;
end;
$$;

grant execute on function public.join_trip(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.settlements enable row level security;

create policy "Signed-in users can view profiles" on public.profiles for select to authenticated using (true);
create policy "Users can update their profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Members can view their trips" on public.trips for select to authenticated using (public.is_trip_member(id));
create policy "Users can create trips" on public.trips for insert to authenticated with check (created_by = auth.uid());
create policy "Admins can update trips" on public.trips for update to authenticated using (public.is_trip_admin(id)) with check (public.is_trip_admin(id));
create policy "Admins can delete trips" on public.trips for delete to authenticated using (public.is_trip_admin(id));

create policy "Members can view trip members" on public.trip_members for select to authenticated using (public.is_trip_member(trip_id));
create policy "Admins can add members" on public.trip_members for insert to authenticated with check (public.is_trip_admin(trip_id));
create policy "Admins can update member roles" on public.trip_members for update to authenticated using (public.is_trip_admin(trip_id)) with check (public.is_trip_admin(trip_id));
create policy "Admins or self can remove membership" on public.trip_members for delete to authenticated using (public.is_trip_admin(trip_id) or user_id = auth.uid());

create policy "Members can view expenses" on public.expenses for select to authenticated using (public.is_trip_member(trip_id));
create policy "Members can add expenses" on public.expenses for insert to authenticated with check (created_by = auth.uid() and public.is_trip_member(trip_id) and public.is_user_in_trip(paid_by, trip_id));
create policy "Creators and admins can edit expenses" on public.expenses for update to authenticated using (created_by = auth.uid() or public.is_trip_admin(trip_id)) with check (public.is_trip_member(trip_id) and public.is_user_in_trip(paid_by, trip_id));
create policy "Creators and admins can delete expenses" on public.expenses for delete to authenticated using (created_by = auth.uid() or public.is_trip_admin(trip_id));

create policy "Members can view expense splits" on public.expense_splits for select to authenticated using (exists (select 1 from public.expenses e where e.id = expense_id and public.is_trip_member(e.trip_id)));
create policy "Members can add expense splits" on public.expense_splits for insert to authenticated with check (exists (select 1 from public.expenses e where e.id = expense_id and public.is_trip_member(e.trip_id) and public.is_user_in_trip(user_id, e.trip_id)));
create policy "Creators and admins can update splits" on public.expense_splits for update to authenticated using (exists (select 1 from public.expenses e where e.id = expense_id and (e.created_by = auth.uid() or public.is_trip_admin(e.trip_id)))) with check (true);
create policy "Creators and admins can delete splits" on public.expense_splits for delete to authenticated using (exists (select 1 from public.expenses e where e.id = expense_id and (e.created_by = auth.uid() or public.is_trip_admin(e.trip_id))));

create policy "Members can view settlements" on public.settlements for select to authenticated using (public.is_trip_member(trip_id));
create policy "Members can add settlements" on public.settlements for insert to authenticated with check (created_by = auth.uid() and public.is_trip_member(trip_id) and public.is_user_in_trip(from_user, trip_id) and public.is_user_in_trip(to_user, trip_id));
create policy "Participants and admins can update settlements" on public.settlements for update to authenticated using (from_user = auth.uid() or to_user = auth.uid() or public.is_trip_admin(trip_id)) with check (public.is_trip_member(trip_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 10485760, array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.receipt_trip_id(path text)
returns uuid language sql immutable set search_path = public as $$
  select case
    when (storage.foldername(path))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    then ((storage.foldername(path))[2])::uuid
    else null
  end;
$$;

create policy "Trip members can view receipts" on storage.objects for select to authenticated using (bucket_id = 'receipts' and public.is_trip_member(public.receipt_trip_id(name)));
create policy "Members can upload receipts" on storage.objects for insert to authenticated with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text and public.is_trip_member(public.receipt_trip_id(name)));
create policy "Owners can update receipts" on storage.objects for update to authenticated using (bucket_id = 'receipts' and owner_id = auth.uid()::text) with check (bucket_id = 'receipts' and owner_id = auth.uid()::text);
create policy "Owners can delete receipts" on storage.objects for delete to authenticated using (bucket_id = 'receipts' and owner_id = auth.uid()::text);
