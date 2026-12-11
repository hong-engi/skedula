-- Skedula 할 일 테이블. 데스크톱과 모바일이 같은 계정으로 이 테이블을 공유한다.
create table if not exists public.tasks (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  kind text not null default '할 일' check (kind in ('할 일', '버킷리스트')),
  level smallint not null default 5 check (level between 1 and 10),
  due date,
  due_time text check (due_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  today_date date,
  at_min smallint check (at_min between 0 and 1439),
  len_min smallint check (len_min between 5 and 1440),
  done boolean not null default false,
  -- 지운 일도 행은 남겨서 다른 기기가 지워진 것을 알게 한다
  deleted boolean not null default false,
  updated_at timestamptz not null default now()
);
create index if not exists tasks_user_idx on public.tasks (user_id);

-- 본인 할 일만 읽고 쓸 수 있다.
alter table public.tasks enable row level security;
create policy "tasks are private to their owner" on public.tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 다른 기기에서 바꾼 내용을 바로 받도록 실시간 변경 알림을 켠다.
alter publication supabase_realtime add table public.tasks;
