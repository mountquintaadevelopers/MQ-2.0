-- ════════════════════════════════════════════════════════════════════════════
-- 005 · The blog (blog Step 1, migration B) - run AFTER 004 has run on its own.
-- SEO writers write and publish posts; anyone reads published ones. Admins and managers have no blog
-- access (their leads access is unchanged). Check at the end: true · 2 · 5 · true.
-- ════════════════════════════════════════════════════════════════════════════

-- 1. Helpers: "is this person an SEO writer?" and "may they open the blog dashboard?" (the same for now)
create or replace function public.is_blog_writer()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select role = 'seo' from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.can_view_blog_dashboard()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_blog_writer()
$$;

revoke execute on function public.is_blog_writer(), public.can_view_blog_dashboard() from public, anon;
grant execute on function public.is_blog_writer(), public.can_view_blog_dashboard() to authenticated;

-- 2. Changing roles, now with the SEO writer:
--    admin → any role on anyone (not themselves) · manager → client to manager · seo → client to SEO writer
create or replace function public.set_user_role(target_id uuid, new_role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
declare
  caller_role public.app_role := public.my_role();
  target_role public.app_role;
begin
  if auth.uid() is null then
    raise exception 'You need to be logged in to change a role.';
  end if;
  if target_id = auth.uid() then
    raise exception 'You cannot change your own role.';
  end if;

  select role into target_role from public.profiles where id = target_id;
  if not found then
    raise exception 'That user does not exist.';
  end if;

  if caller_role = 'admin' then
    null; -- admins may set any role
  elsif caller_role = 'manager' then
    if not (target_role = 'client' and new_role = 'manager') then
      raise exception 'A manager can only turn a client into a manager.';
    end if;
  elsif caller_role = 'seo' then
    if not (target_role = 'client' and new_role = 'seo') then
      raise exception 'An SEO writer can only turn a client into an SEO writer.';
    end if;
  else
    raise exception 'Only an admin, a manager or an SEO writer can change roles.';
  end if;

  update public.profiles set role = new_role where id = target_id;
end;
$$;

-- 3. The posts
create type public.blog_status as enum ('draft', 'published');

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  -- the address: /blog/<slug> - lower-case words joined by single hyphens
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  status public.blog_status not null default 'draft',
  -- when it appears on the site; a time in the future = scheduled
  published_at timestamptz,
  title text not null default '' check (char_length(title) <= 200),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  category text,                                  -- the list lives in the site's config.js (blog.categories)
  tags text[] not null default '{}',
  featured boolean not null default false,        -- the newest featured post shows large on /blog
  author_name text not null default 'Mount Quintaa Team',
  cover_image_url text,
  cover_image_alt text,
  meta_title text check (meta_title is null or char_length(meta_title) <= 200),
  meta_description text check (meta_description is null or char_length(meta_description) <= 400),
  main_keyword text,
  content jsonb not null default '[]'::jsonb check (jsonb_typeof(content) = 'array'),
  faqs jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array'),
  read_minutes integer not null default 1 check (read_minutes >= 1),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- a published post always has a publish time
  constraint blog_posts_published_has_date check (status = 'draft' or published_at is not null)
);

create index blog_posts_status_published_idx on public.blog_posts (status, published_at desc);

-- updated_at (the shared function from 001) and updated_by (who saved last) on every save
create trigger blog_posts_set_updated_at
before update on public.blog_posts
for each row execute function public.set_updated_at();

create or replace function public.stamp_blog_post_editor()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_by := auth.uid();
  return new;
end;
$$;

create trigger blog_posts_stamp_editor
before insert or update on public.blog_posts
for each row execute function public.stamp_blog_post_editor();

-- 4. Security rules: everyone (signed out too) reads published posts whose time has come;
--    SEO writers read everything (drafts too) and are the only ones who add, change or delete.
alter table public.blog_posts enable row level security;

create policy "Anyone reads live posts" on public.blog_posts
for select to anon, authenticated
using (status = 'published' and published_at <= now());

create policy "SEO writers read every post" on public.blog_posts
for select to authenticated
using (public.can_view_blog_dashboard());

create policy "SEO writers add posts" on public.blog_posts
for insert to authenticated
with check (public.is_blog_writer());

create policy "SEO writers change posts" on public.blog_posts
for update to authenticated
using (public.is_blog_writer())
with check (public.is_blog_writer());

create policy "SEO writers delete posts" on public.blog_posts
for delete to authenticated
using (public.is_blog_writer());

revoke all on public.blog_posts from anon, authenticated;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

-- 5. Images: a public bucket (anyone can see the pictures by their address), 5 MB, image types only.
--    Only SEO writers upload, replace or remove.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-images', 'blog-images', true, 5242880, array['image/webp', 'image/jpeg', 'image/png', 'image/avif', 'image/gif'])
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "Blog images: SEO writers see the files" on storage.objects
for select to authenticated
using (bucket_id = 'blog-images' and public.is_blog_writer());

create policy "Blog images: SEO writers upload" on storage.objects
for insert to authenticated
with check (bucket_id = 'blog-images' and public.is_blog_writer());

create policy "Blog images: SEO writers replace" on storage.objects
for update to authenticated
using (bucket_id = 'blog-images' and public.is_blog_writer())
with check (bucket_id = 'blog-images' and public.is_blog_writer());

create policy "Blog images: SEO writers remove" on storage.objects
for delete to authenticated
using (bucket_id = 'blog-images' and public.is_blog_writer());

-- 6. Check (read only) - expect true · 2 · 5 · true
select
  exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'app_role' and e.enumlabel = 'seo') as seo_role,
  (select count(*) from pg_proc where proname in ('is_blog_writer', 'can_view_blog_dashboard')) as helpers,
  (select count(*) from pg_policies where tablename = 'blog_posts') as post_policies,
  exists (select 1 from storage.buckets where id = 'blog-images' and public) as image_bucket;
