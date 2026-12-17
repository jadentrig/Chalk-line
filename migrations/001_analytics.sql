create table if not exists pageviews (
  id bigserial primary key,
  viewed_at timestamptz not null default now(),
  day date not null,
  path text not null check (char_length(path) between 1 and 200),
  referrer_domain text check (referrer_domain is null or char_length(referrer_domain) <= 253),
  device text not null check (device in ('mobile', 'tablet', 'desktop', 'bot', 'unknown')),
  country char(2),
  visitor_hash text not null check (char_length(visitor_hash) = 64)
);

create index if not exists pageviews_day_idx on pageviews (day);
create index if not exists pageviews_path_day_idx on pageviews (path, day);
create index if not exists pageviews_visitor_viewed_idx on pageviews (visitor_hash, viewed_at);

create table if not exists app_kv (
  key text primary key,
  value text not null
);

create table if not exists stats_unlock_attempts (
  id bigserial primary key,
  attempted_at timestamptz not null default now(),
  succeeded boolean not null
);

create index if not exists stats_unlock_attempts_time_idx on stats_unlock_attempts (attempted_at);
