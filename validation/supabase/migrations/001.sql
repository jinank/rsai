create schema if not exists marketing;
create table if not exists marketing.leads(
 id uuid primary key, email text unique not null, created timestamptz default now(), plan text, updates boolean not null, variant text not null, visitor uuid, first_touch jsonb,last_touch jsonb,country text, profile jsonb, sent boolean default false, unsubscribed timestamptz);
create table if not exists marketing.events(id uuid primary key, visitor uuid, kind text not null, detail text, variant text, created timestamptz default now());
create index if not exists visitors on marketing.events(visitor);
create table if not exists marketing.costs(id uuid primary key,campaign text, cents int check(cents>=0),clicks int check(clicks>=0),created timestamptz default now());
create table if not exists marketing.sales(id text primary key,lead uuid references marketing.leads, cents int check(cents>0),created timestamptz default now());
create table if not exists marketing.limits(bucket text primary key,hits int, expires timestamptz);
alter table marketing.leads enable row level security;
alter table marketing.events enable row level security;
alter table marketing.costs enable row level security;
alter table marketing.sales enable row level security;
alter table marketing.limits enable row level security;
revoke all on schema marketing from public;
