create table public.calculations (
  id bigint generated always as identity primary key,
  expression text not null check (char_length(expression) between 1 and 200),
  result double precision not null,
  source text not null default 'keypad' check (source in ('keypad', 'form')),
  created_at timestamptz not null default now()
);

comment on table public.calculations is 'History of calculations made in the React calculator app.';

create index calculations_created_at_idx on public.calculations (created_at desc);

alter table public.calculations enable row level security;

-- The app has no login, so the public (anon) key may read and add history rows,
-- but cannot change or delete them.
create policy "Anyone can read calculations"
  on public.calculations for select
  to anon, authenticated
  using (true);

create policy "Anyone can add calculations"
  on public.calculations for insert
  to anon, authenticated
  with check (true);
