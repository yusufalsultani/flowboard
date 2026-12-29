-- ============================================================================
-- FlowBoard - complete Supabase schema
-- Run this file in the Supabase SQL editor, or apply it with the Supabase CLI:
--   supabase db push
-- It is idempotent enough to run on a fresh project in one pass.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Boards
-- ----------------------------------------------------------------------------
create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '',
  background text not null default 'indigo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists boards_user_id_idx on public.boards (user_id);
create index if not exists boards_user_updated_idx on public.boards (user_id, updated_at desc);

-- ----------------------------------------------------------------------------
-- 3. Lists (Kanban columns)
-- ----------------------------------------------------------------------------
create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  position double precision not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists lists_board_position_idx on public.lists (board_id, position);

-- ----------------------------------------------------------------------------
-- 4. Cards (tasks)
-- ----------------------------------------------------------------------------
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text not null default '',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date date,
  labels text[] not null default '{}',
  assignee text,
  position double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cards_list_position_idx on public.cards (list_id, position);
create index if not exists cards_due_date_idx on public.cards (due_date);

-- ----------------------------------------------------------------------------
-- 5. Activity logs
-- ----------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  card_id uuid references public.cards (id) on delete set null,
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_board_created_idx
  on public.activity_logs (board_id, created_at desc);

-- ============================================================================
-- Trigger functions
-- ============================================================================

-- Create a profile row for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profiles.email in sync when the auth email changes.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set email = coalesce(new.email, email)
  where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- Generic updated_at maintenance.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists boards_touch_updated_at on public.boards;
create trigger boards_touch_updated_at
  before update on public.boards
  for each row execute function public.touch_updated_at();

drop trigger if exists cards_touch_updated_at on public.cards;
create trigger cards_touch_updated_at
  before update on public.cards
  for each row execute function public.touch_updated_at();

-- New boards start with a ready-to-use workflow.
create or replace function public.create_default_lists()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.lists (board_id, title, position)
  values
    (new.id, 'To Do', 0),
    (new.id, 'In Progress', 1),
    (new.id, 'Review', 2),
    (new.id, 'Done', 3);
  return new;
end;
$$;

drop trigger if exists boards_create_default_lists on public.boards;
create trigger boards_create_default_lists
  after insert on public.boards
  for each row execute function public.create_default_lists();

-- Board activity bumps boards.updated_at so "Recent boards" stays accurate.
create or replace function public.touch_board_from_list()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_board_id uuid;
begin
  if tg_op = 'DELETE' then
    v_board_id := old.board_id;
  else
    v_board_id := new.board_id;
  end if;

  update public.boards set updated_at = now() where id = v_board_id;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists lists_touch_board on public.lists;
create trigger lists_touch_board
  after insert or update or delete on public.lists
  for each row execute function public.touch_board_from_list();

create or replace function public.touch_board_from_card()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_list_id uuid;
  v_board_id uuid;
begin
  if tg_op = 'DELETE' then
    v_list_id := old.list_id;
  else
    v_list_id := new.list_id;
  end if;

  select board_id into v_board_id
  from public.lists
  where id = v_list_id;

  if v_board_id is not null then
    update public.boards set updated_at = now() where id = v_board_id;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists cards_touch_board on public.cards;
create trigger cards_touch_board
  after insert or update or delete on public.cards
  for each row execute function public.touch_board_from_card();

-- ============================================================================
-- Atomic ordering RPC (used by drag and drop)
-- Updates list positions and card positions/columns in one transaction.
-- Raises an error when the caller does not own the board, so a failed move
-- rolls back completely and the client can restore the previous state.
-- ============================================================================
create or replace function public.sync_board_order(
  p_board_id uuid,
  p_lists jsonb default '[]'::jsonb,
  p_cards jsonb default '[]'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.boards
    where id = p_board_id and user_id = auth.uid()
  ) then
    raise exception 'Not authorized to reorder this board' using errcode = '42501';
  end if;

  update public.lists l
  set position = (item ->> 'position')::double precision
  from jsonb_array_elements(coalesce(p_lists, '[]'::jsonb)) as item
  where l.id = (item ->> 'id')::uuid
    and l.board_id = p_board_id;

  update public.cards c
  set list_id = (item ->> 'list_id')::uuid,
      position = (item ->> 'position')::double precision,
      updated_at = now()
  from jsonb_array_elements(coalesce(p_cards, '[]'::jsonb)) as item
  where c.id = (item ->> 'id')::uuid
    and exists (
      select 1 from public.lists l
      where l.id = c.list_id and l.board_id = p_board_id
    )
    and exists (
      select 1 from public.lists l
      where l.id = (item ->> 'list_id')::uuid and l.board_id = p_board_id
    );
end;
$$;

revoke all on function public.sync_board_order(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.sync_board_order(uuid, jsonb, jsonb) to authenticated;

-- ============================================================================
-- Row Level Security
-- Every table is private to its owner. Lists, cards and activity logs are
-- reached through the board that owns them.
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.boards enable row level security;
alter table public.lists enable row level security;
alter table public.cards enable row level security;
alter table public.activity_logs enable row level security;

-- Profiles -------------------------------------------------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Boards ---------------------------------------------------------------------
drop policy if exists "boards_select_own" on public.boards;
create policy "boards_select_own" on public.boards
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "boards_insert_own" on public.boards;
create policy "boards_insert_own" on public.boards
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "boards_update_own" on public.boards;
create policy "boards_update_own" on public.boards
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "boards_delete_own" on public.boards;
create policy "boards_delete_own" on public.boards
  for delete to authenticated using (user_id = auth.uid());

-- Lists ----------------------------------------------------------------------
drop policy if exists "lists_select_own" on public.lists;
create policy "lists_select_own" on public.lists
  for select to authenticated using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "lists_insert_own" on public.lists;
create policy "lists_insert_own" on public.lists
  for insert to authenticated with check (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "lists_update_own" on public.lists;
create policy "lists_update_own" on public.lists
  for update to authenticated
  using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "lists_delete_own" on public.lists;
create policy "lists_delete_own" on public.lists
  for delete to authenticated using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.user_id = auth.uid()
    )
  );

-- Cards ----------------------------------------------------------------------
drop policy if exists "cards_select_own" on public.cards;
create policy "cards_select_own" on public.cards
  for select to authenticated using (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "cards_insert_own" on public.cards;
create policy "cards_insert_own" on public.cards
  for insert to authenticated with check (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "cards_update_own" on public.cards;
create policy "cards_update_own" on public.cards
  for update to authenticated
  using (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "cards_delete_own" on public.cards;
create policy "cards_delete_own" on public.cards
  for delete to authenticated using (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.user_id = auth.uid()
    )
  );

-- Activity logs --------------------------------------------------------------
drop policy if exists "activity_logs_select_own" on public.activity_logs;
create policy "activity_logs_select_own" on public.activity_logs
  for select to authenticated using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "activity_logs_insert_own" on public.activity_logs;
create policy "activity_logs_insert_own" on public.activity_logs
  for insert to authenticated with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.boards b
      where b.id = board_id and b.user_id = auth.uid()
    )
  );

-- Table privileges -----------------------------------------------------------
revoke all on public.profiles, public.boards, public.lists, public.cards, public.activity_logs from anon;
grant select, insert, update, delete
  on public.profiles, public.boards, public.lists, public.cards, public.activity_logs
  to authenticated;
