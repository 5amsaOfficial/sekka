-- سكة stage 2: avatars, friends, crews
alter table public.sekka_users add column if not exists avatar text not null default 'pilot';
alter table public.sekka_users add column if not exists crew_id uuid;

create table if not exists public.sekka_friends (
  id uuid primary key default gen_random_uuid(),
  requester uuid not null references public.sekka_users(id) on delete cascade,
  addressee uuid not null references public.sekka_users(id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  unique (requester, addressee)
);
alter table public.sekka_friends enable row level security;

create table if not exists public.sekka_crews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  uname_lower text not null unique,
  owner uuid not null references public.sekka_users(id) on delete cascade,
  is_private boolean not null default false,
  trips int not null default 0,
  total_mins int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.sekka_crews enable row level security;

create table if not exists public.sekka_crew_members (
  crew_id uuid not null references public.sekka_crews(id) on delete cascade,
  user_id uuid not null references public.sekka_users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (crew_id, user_id)
);
alter table public.sekka_crew_members enable row level security;
create unique index if not exists sekka_crew_members_one_per_user on public.sekka_crew_members(user_id);

create or replace function public.sekka_out(u public.sekka_users)
returns jsonb language sql stable as $$
  select jsonb_build_object(
    'username', u.username,
    'name', u.display_name,
    'trips', u.trips,
    'total_mins', u.total_mins,
    'avatar', u.avatar
  );
$$;

create or replace function public.sekka_user_by_token(p_token text)
returns public.sekka_users language sql stable security definer set search_path = public as $$
  select u2.* from public.sekka_sessions s
    join public.sekka_users u2 on u2.id = s.user_id
   where s.token = p_token and s.expires_at > now();
$$;

create or replace function public.sekka_avatar_set(p_token text, p_avatar text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  if p_avatar !~ '^[a-z0-9_]{1,20}$' then return jsonb_build_object('error','bad_avatar'); end if;
  update public.sekka_users set avatar = p_avatar where id = u.id returning * into u;
  return jsonb_build_object('user', public.sekka_out(u));
end $$;

create or replace function public.sekka_avatar_list(p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('ok', true);
$$;

create or replace function public.sekka_friend_rel(p_me uuid, p_other uuid)
returns text language sql stable as $$
  select coalesce((
    select case when f.status = 'accepted' then 'friends'
                when f.requester = p_me then 'outgoing'
                else 'incoming' end
      from public.sekka_friends f
     where (f.requester = p_me and f.addressee = p_other)
        or (f.requester = p_other and f.addressee = p_me)
     limit 1), 'none');
$$;

create or replace function public.sekka_friend_search(p_token text, p_q text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; q text; res jsonb;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  q := btrim(coalesce(p_q,''));
  if length(q) < 2 then return jsonb_build_object('users', '[]'::jsonb); end if;
  select coalesce(jsonb_agg(jsonb_build_object(
            'username', x.username, 'name', x.display_name, 'avatar', x.avatar,
            'trips', x.trips, 'rel', public.sekka_friend_rel(u.id, x.id)) order by x.trips desc), '[]'::jsonb)
    into res
    from (select * from public.sekka_users
           where id <> u.id
             and (username ilike '%'||q||'%' or display_name ilike '%'||q||'%')
           order by username limit 12) x;
  return jsonb_build_object('users', res);
end $$;

create or replace function public.sekka_friends(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; fr jsonb; inc jsonb; out_ jsonb;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  select coalesce(jsonb_agg(jsonb_build_object('username', x.username, 'name', x.display_name,
           'avatar', x.avatar, 'trips', x.trips) order by x.trips desc), '[]'::jsonb) into fr
    from public.sekka_friends f join public.sekka_users x
      on x.id = case when f.requester = u.id then f.addressee else f.requester end
   where f.status = 'accepted' and (f.requester = u.id or f.addressee = u.id);
  select coalesce(jsonb_agg(jsonb_build_object('username', x.username, 'name', x.display_name,
           'avatar', x.avatar, 'trips', x.trips) order by f.created_at desc), '[]'::jsonb) into inc
    from public.sekka_friends f join public.sekka_users x on x.id = f.requester
   where f.status = 'pending' and f.addressee = u.id;
  select coalesce(jsonb_agg(jsonb_build_object('username', x.username, 'name', x.display_name,
           'avatar', x.avatar, 'trips', x.trips) order by f.created_at desc), '[]'::jsonb) into out_
    from public.sekka_friends f join public.sekka_users x on x.id = f.addressee
   where f.status = 'pending' and f.requester = u.id;
  return jsonb_build_object('friends', fr, 'incoming', inc, 'outgoing', out_);
end $$;

create or replace function public.sekka_friend_request(p_token text, p_username text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; t public.sekka_users; rel text;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  select * into t from public.sekka_users where uname_lower = lower(btrim(coalesce(p_username,'')));
  if t.id is null then return jsonb_build_object('error','no_user'); end if;
  if t.id = u.id then return jsonb_build_object('error','self'); end if;
  rel := public.sekka_friend_rel(u.id, t.id);
  if rel = 'friends' then return jsonb_build_object('error','already_friends'); end if;
  if rel = 'outgoing' then return jsonb_build_object('error','already_sent'); end if;
  if rel = 'incoming' then
    update public.sekka_friends set status = 'accepted'
     where requester = t.id and addressee = u.id and status = 'pending';
    return jsonb_build_object('ok', true, 'rel', 'friends');
  end if;
  insert into public.sekka_friends (requester, addressee, status) values (u.id, t.id, 'pending');
  return jsonb_build_object('ok', true, 'rel', 'outgoing');
end $$;

create or replace function public.sekka_friend_respond(p_token text, p_username text, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; t public.sekka_users;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  select * into t from public.sekka_users where uname_lower = lower(btrim(coalesce(p_username,'')));
  if t.id is null then return jsonb_build_object('error','no_user'); end if;
  if p_accept then
    update public.sekka_friends set status = 'accepted'
     where requester = t.id and addressee = u.id and status = 'pending';
  else
    delete from public.sekka_friends
     where requester = t.id and addressee = u.id and status = 'pending';
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.sekka_friend_remove(p_token text, p_username text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; t public.sekka_users;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  select * into t from public.sekka_users where uname_lower = lower(btrim(coalesce(p_username,'')));
  if t.id is null then return jsonb_build_object('error','no_user'); end if;
  delete from public.sekka_friends
   where (requester = u.id and addressee = t.id) or (requester = t.id and addressee = u.id);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.sekka_crew_out(c public.sekka_crews)
returns jsonb language sql stable as $$
  select jsonb_build_object('id', c.id, 'name', c.name, 'private', c.is_private,
                            'trips', c.trips, 'total_mins', c.total_mins);
$$;

create or replace function public.sekka_crew_me(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; c public.sekka_crews; mem jsonb;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  select cc.* into c from public.sekka_crew_members m join public.sekka_crews cc on cc.id = m.crew_id
   where m.user_id = u.id;
  if c.id is null then return jsonb_build_object('crew', null); end if;
  select coalesce(jsonb_agg(jsonb_build_object('username', x.username, 'name', x.display_name,
           'avatar', x.avatar, 'trips', x.trips) order by m.joined_at), '[]'::jsonb) into mem
    from public.sekka_crew_members m join public.sekka_users x on x.id = m.user_id
   where m.crew_id = c.id;
  return jsonb_build_object('crew', public.sekka_crew_out(c) || jsonb_build_object('members', mem, 'owner', (select username from public.sekka_users where id = c.owner)));
end $$;

create or replace function public.sekka_crew_list(p_token text, p_q text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; q text; res jsonb;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  q := btrim(coalesce(p_q,''));
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'trips', x.trips,
            'members', x.members) order by x.trips desc, x.name), '[]'::jsonb) into res
    from (select c.id, c.name, c.trips,
                 (select count(*) from public.sekka_crew_members m where m.crew_id = c.id) as members
            from public.sekka_crews c
           where c.is_private = false
             and (q = '' or c.name ilike '%'||q||'%')
             and not exists (select 1 from public.sekka_crew_members m2 where m2.crew_id = c.id and m2.user_id = u.id)
           order by c.trips desc, c.name limit 20) x;
  return jsonb_build_object('crews', res);
end $$;

create or replace function public.sekka_crew_create(p_token text, p_name text, p_private boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; c public.sekka_crews; nm text;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  if exists (select 1 from public.sekka_crew_members where user_id = u.id) then
    return jsonb_build_object('error','in_crew');
  end if;
  nm := btrim(coalesce(p_name,''));
  if length(nm) < 2 or length(nm) > 24 then return jsonb_build_object('error','bad_name'); end if;
  if exists (select 1 from public.sekka_crews where uname_lower = lower(nm)) then
    return jsonb_build_object('error','name_taken');
  end if;
  insert into public.sekka_crews (name, uname_lower, owner, is_private)
  values (nm, lower(nm), u.id, coalesce(p_private,false)) returning * into c;
  insert into public.sekka_crew_members (crew_id, user_id) values (c.id, u.id);
  update public.sekka_users set crew_id = c.id where id = u.id;
  return public.sekka_crew_me(p_token);
end $$;

create or replace function public.sekka_crew_join(p_token text, p_crew_id uuid, p_name text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; c public.sekka_crews;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  if exists (select 1 from public.sekka_crew_members where user_id = u.id) then
    return jsonb_build_object('error','in_crew');
  end if;
  if p_crew_id is not null then
    select * into c from public.sekka_crews where id = p_crew_id;
  else
    select * into c from public.sekka_crews where uname_lower = lower(btrim(coalesce(p_name,'')));
  end if;
  if c.id is null then return jsonb_build_object('error','no_crew'); end if;
  if c.is_private and lower(btrim(coalesce(p_name,''))) <> c.uname_lower then
    return jsonb_build_object('error','private');
  end if;
  if (select count(*) from public.sekka_crew_members where crew_id = c.id) >= 10 then
    return jsonb_build_object('error','crew_full');
  end if;
  insert into public.sekka_crew_members (crew_id, user_id) values (c.id, u.id);
  update public.sekka_users set crew_id = c.id where id = u.id;
  return public.sekka_crew_me(p_token);
end $$;

create or replace function public.sekka_crew_leave(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; cid uuid; own uuid;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  select crew_id into cid from public.sekka_crew_members where user_id = u.id;
  if cid is null then return jsonb_build_object('crew', null); end if;
  select owner into own from public.sekka_crews where id = cid;
  delete from public.sekka_crew_members where user_id = u.id and crew_id = cid;
  update public.sekka_users set crew_id = null where id = u.id;
  if own = u.id then
    delete from public.sekka_crews where id = cid;
    update public.sekka_users set crew_id = null where crew_id = cid;
  end if;
  return jsonb_build_object('crew', null);
end $$;

create or replace function public.sekka_crew_add_friend(p_token text, p_username text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; t public.sekka_users; cid uuid;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  select crew_id into cid from public.sekka_crew_members where user_id = u.id;
  if cid is null then return jsonb_build_object('error','no_crew'); end if;
  select * into t from public.sekka_users where uname_lower = lower(btrim(coalesce(p_username,'')));
  if t.id is null then return jsonb_build_object('error','no_user'); end if;
  if public.sekka_friend_rel(u.id, t.id) <> 'friends' then return jsonb_build_object('error','not_friends'); end if;
  if exists (select 1 from public.sekka_crew_members where user_id = t.id) then
    return jsonb_build_object('error','they_have_crew');
  end if;
  if (select count(*) from public.sekka_crew_members where crew_id = cid) >= 10 then
    return jsonb_build_object('error','crew_full');
  end if;
  insert into public.sekka_crew_members (crew_id, user_id) values (cid, t.id);
  update public.sekka_users set crew_id = cid where id = t.id;
  return public.sekka_crew_me(p_token);
end $$;

-- trips now also feed the crew counter
create or replace function public.sekka_trip(p_token text, p_mins int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.sekka_users; cid uuid;
begin
  select * into u from public.sekka_user_by_token(p_token);
  if u.id is null then return jsonb_build_object('error','no_session'); end if;
  update public.sekka_users
     set trips = trips + 1,
         total_mins = total_mins + greatest(0, coalesce(p_mins,0))
   where id = u.id
  returning * into u;
  select crew_id into cid from public.sekka_crew_members where user_id = u.id;
  if cid is not null then
    update public.sekka_crews
       set trips = trips + 1,
           total_mins = total_mins + greatest(0, coalesce(p_mins,0))
     where id = cid;
  end if;
  return jsonb_build_object('user', public.sekka_out(u));
end $$;

grant execute on function public.sekka_avatar_set(text, text) to anon, authenticated;
grant execute on function public.sekka_friend_search(text, text) to anon, authenticated;
grant execute on function public.sekka_friends(text) to anon, authenticated;
grant execute on function public.sekka_friend_request(text, text) to anon, authenticated;
grant execute on function public.sekka_friend_respond(text, text, boolean) to anon, authenticated;
grant execute on function public.sekka_friend_remove(text, text) to anon, authenticated;
grant execute on function public.sekka_crew_me(text) to anon, authenticated;
grant execute on function public.sekka_crew_list(text, text) to anon, authenticated;
grant execute on function public.sekka_crew_create(text, text, boolean) to anon, authenticated;
grant execute on function public.sekka_crew_join(text, uuid, text) to anon, authenticated;
grant execute on function public.sekka_crew_leave(text) to anon, authenticated;
grant execute on function public.sekka_crew_add_friend(text, text) to anon, authenticated;
