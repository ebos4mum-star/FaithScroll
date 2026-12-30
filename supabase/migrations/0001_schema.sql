-- FaithScroll shared community schema (Supabase/Postgres). NOT deployed; see docs/12-backend-architecture.md.
-- Personal data (notes, reflections, history, saved prayers, preferences) is deliberately NOT here: it stays on-device.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 1 and 60),
  bio text not null default '' check (char_length(bio) <= 280),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('moderator','admin')),
  primary key (user_id, role)
);

create table public.user_restrictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('muted','banned')),
  reason text not null default '',
  until timestamptz,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index on public.user_restrictions (user_id);

-- target_key: user uuid, or "provider:handle" for a creator on an embedded platform
create table public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('user','creator')),
  target_key text not null check (char_length(target_key) between 1 and 120),
  created_at timestamptz not null default now(),
  primary key (follower_id, target_type, target_key)
);
create index on public.follows (target_type, target_key);

create table public.post_likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id text not null check (char_length(post_id) between 1 and 80),
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index on public.post_likes (post_id);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id text not null check (char_length(post_id) between 1 and 80),
  author_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  moderation_status text not null default 'visible' check (moderation_status in ('visible','pending_review','hidden','removed')),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);
create index on public.comments (post_id, created_at);
create index on public.comments (parent_id);

-- author_id is always stored (accountability). "anonymous" only controls what OTHER users see.
create table public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('Healing','Family','Guidance','Grief','Peace','Gratitude','Other')),
  body text not null check (char_length(body) between 3 and 1000),
  anonymous boolean not null default true,
  status text not null default 'open' check (status in ('open','answered')),
  testimony text check (testimony is null or char_length(testimony) <= 1000),
  moderation_status text not null default 'visible' check (moderation_status in ('visible','pending_review','hidden','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  answered_at timestamptz,
  deleted_at timestamptz
);
create index on public.prayer_requests (created_at desc);
create index on public.prayer_requests (author_id);

create table public.prayer_prayers ( -- "I prayed for you"
  request_id uuid not null references public.prayer_requests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (request_id, user_id)
);

create table public.prayer_responses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.prayer_requests(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('encouragement','scripture')),
  body text not null check (char_length(body) between 1 and 500),
  scripture_ref text check (scripture_ref is null or scripture_ref ~ '^([1-3] )?[A-Za-z][A-Za-z ]+ [0-9]+(:[0-9]+([-–][0-9]+)?)?$'),
  moderation_status text not null default 'visible' check (moderation_status in ('visible','pending_review','hidden','removed')),
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (kind <> 'scripture' or scripture_ref is not null)
);
create index on public.prayer_responses (request_id, created_at);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('prayed','response','answered','reply','follow','moderation')),
  actor_id uuid references auth.users(id) on delete set null, -- null for anything that must stay anonymous
  ref_type text not null,
  ref_id text not null,
  data jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);

create table public.blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index on public.blocks (blocked_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users(id) on delete set null,
  target_type text not null check (target_type in ('post','comment','prayer_request','prayer_response','user')),
  target_id text not null,
  reason text not null check (reason in ('spam','scam','harassment','hate','sexual','self_harm','misinformation','copyright','other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open','actioned','dismissed')),
  resolved_by uuid,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);
create index on public.reports (status, created_at);

create table public.mod_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null,
  action text not null,
  target_type text not null,
  target_id text not null,
  reason text not null default '',
  created_at timestamptz not null default now()
);

create table public.rate_events (
  user_id uuid not null,
  action text not null,
  at timestamptz not null default now()
);
create index on public.rate_events (user_id, action, at);
