-- Histórico de treino. Cole no SQL Editor do projeto Supabase e execute.
-- Cada linha é uma série; "dados" é a série como o app a salva.
create table public.series (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  ts bigint not null,
  dados jsonb,
  -- Apagar vira marca, não some: é assim que o outro aparelho fica sabendo.
  apagada boolean not null default false,
  primary key (user_id, id),
  constraint dados_pequenos check (dados is null or octet_length(dados::text) < 4000)
);

create index series_por_data on public.series (user_id, ts, id);

alter table public.series enable row level security;

-- Cada pessoa só enxerga e grava as próprias séries. Sem login, nada.
revoke all on public.series from anon, authenticated;
grant select, insert, update on public.series to authenticated;

create policy "ler as proprias" on public.series
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar as proprias" on public.series
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "mudar as proprias" on public.series
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
