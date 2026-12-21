-- 在 Supabase 项目的 SQL Editor 中完整执行一次本文件。
-- 表：每篇文章一行，post_slug 使用文章编号（例如 '1'、'2'），新文章可使用文件名。

create table if not exists public.post_likes (
  post_slug text primary key,
  likes_count integer not null default 0 check (likes_count >= 0),
  updated_at timestamptz not null default now()
);

alter table public.post_likes enable row level security;

-- 允许匿名访客和已登录用户读取点赞数（写入仍只能通过下面的 RPC）。
grant usage on schema public to anon, authenticated;
grant select on public.post_likes to anon, authenticated;

drop policy if exists "allow public read likes" on public.post_likes;
create policy "allow public read likes"
  on public.post_likes for select
  using (true);

-- 不允许客户端直接 insert/update，点赞只能通过下面的原子 RPC 完成。
drop policy if exists "allow public upsert likes" on public.post_likes;
drop policy if exists "allow public update likes" on public.post_likes;

create or replace function public.increment_post_like(p_slug text, p_delta integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count integer;
begin
  if p_delta is null or p_delta not in (1, -1) then
    raise exception 'p_delta must be 1 or -1';
  end if;
  if p_slug is null or length(btrim(p_slug)) = 0 then
    raise exception 'p_slug is required';
  end if;

  if p_delta = 1 then
    insert into public.post_likes (post_slug, likes_count, updated_at)
    values (btrim(p_slug), 1, now())
    on conflict (post_slug) do update
      set likes_count = public.post_likes.likes_count + 1,
          updated_at = now()
    returning likes_count into new_count;
  else
    update public.post_likes
       set likes_count = greatest(public.post_likes.likes_count - 1, 0),
           updated_at = now()
     where post_slug = btrim(p_slug)
    returning likes_count into new_count;
    if new_count is null then
      new_count := 0;
    end if;
  end if;

  return new_count;
end;
$$;

revoke all on function public.increment_post_like(text, integer) from public;
grant execute on function public.increment_post_like(text, integer) to anon, authenticated;

-- 把现有 6 篇文章的初始点赞数迁移进共享表（可重复执行）。
insert into public.post_likes (post_slug, likes_count)
values
  ('1', 42),
  ('2', 68),
  ('3', 53),
  ('4', 36),
  ('5', 57),
  ('6', 45)
on conflict (post_slug) do nothing;
