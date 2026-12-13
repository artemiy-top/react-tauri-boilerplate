create table if not exists notes (
  id integer generated always as identity primary key,
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists notes_created_at_idx on notes (created_at desc);
