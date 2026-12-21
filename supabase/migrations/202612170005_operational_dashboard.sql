-- Use the same RLS views and emission filter as the target workspaces.
create function public.get_work_queue() returns jsonb
language sql stable security invoker set search_path = '' as $$
  with tasks as materialized (
    select a.id, a.title, coalesce(c.contact_name, a.contact_name, 'Sin responsable') as contact,
      s.payment_pending_requests + s.certificate_pending_count as payments,
      s.attendance_pending_count as attendance,
      case when s.attended_count > 0 and a.certificate_mode <> 'none' then
        coalesce((select total_count from public.get_activity_certificate_candidates_filtered(
          a.id, p_limit => 1, p_emission_state => 'ready')), 0)
        else 0 end as ready
    from public.activity_participation_summary s
    join public.activities a on a.id = s.activity_id
    left join public.activity_contacts c on c.id = a.contact_id
    where public.has_internal_session() and public.can_manage_activity(a.id)
      and a.deleted_at is null and a.status <> 'archived'
  )
  select coalesce(jsonb_agg(to_jsonb(t) order by contact, title, id), '[]')
  from tasks t where payments > 0 or attendance > 0 or ready > 0
$$;
revoke all on function public.get_work_queue() from public, anon;
grant execute on function public.get_work_queue() to authenticated;

create function public.get_catalog_usage(p_kind text, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_administrator() then raise exception 'UNAUTHORIZED' using errcode='42501'; end if;
  return (
    with items as (
      select a.id, a.type::text as kind, a.title, a.status::text
      from public.activities a where a.deleted_at is null and (
        (p_kind = 'categories' and a.category_id = p_id) or
        (p_kind = 'contacts' and a.contact_id = p_id) or
        (p_kind = 'venues' and a.venue_id = p_id) or
        (p_kind = 'speakers' and exists (select 1 from public.activity_speakers s
          where s.activity_id = a.id and s.speaker_id = p_id and s.deleted_at is null)))
      union all
      select c.id, 'course', c.title, c.status::text from public.courses c
      where c.deleted_at is null and p_kind = 'speakers' and exists (
        select 1 from public.course_instructors i where i.course_id = c.id
          and i.speaker_id = p_id and i.deleted_at is null)
    )
    select jsonb_build_object('items', coalesce(jsonb_agg(to_jsonb(i) order by title, id), '[]'),
      'certificates', (select count(*) from public.certificates where p_kind = 'speakers'
        and speaker_id = p_id and deleted_at is null))
    from items i
  );
end;
$$;

-- Report only. Include archived and soft-deleted references in the exclusion set.
create function public.list_unreferenced_images(p_page integer default 1) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_administrator() then raise exception 'UNAUTHORIZED' using errcode='42501'; end if;
  return (
    with used(bucket_id, name) as (
      select 'activity-images', banner_path from public.activities
      union all select 'activity-images', unnest(program_image_paths) from public.activities
      union all select 'course-banners', banner_path from public.courses
      union all select 'speaker-images', photo_path from public.speakers
    ), unused as materialized (
      select o.bucket_id, o.name, o.created_at, o.name like 'staging/%' as temporary
      from storage.objects o
      where o.bucket_id in ('activity-images','course-banners','speaker-images')
        and o.name ~* '\.(jpe?g|webp|png|avif|gif)$'
        and not exists (select 1 from used u where u.bucket_id = o.bucket_id and u.name = o.name)
    ), items as (
      select * from unused order by created_at, bucket_id, name limit 30 offset 30::bigint * (greatest(p_page,1)-1)
    )
    select jsonb_build_object('total', (select count(*) from unused),
      'items', coalesce(jsonb_agg(to_jsonb(i) order by created_at, bucket_id, name), '[]')) from items i
  );
end;
$$;
revoke all on function public.get_catalog_usage(text,uuid), public.list_unreferenced_images(integer) from public, anon;
grant execute on function public.get_catalog_usage(text,uuid), public.list_unreferenced_images(integer) to authenticated;

-- One heartbeat, no delivery identifiers, certificate identifiers or payloads.
create schema operations_internal;
revoke all on schema operations_internal from public, anon, authenticated;
create table operations_internal.heartbeat (
  singleton boolean primary key default true check (singleton),
  installed_at timestamptz not null default now(),
  last_run timestamptz,
  pdf_error timestamptz
);
insert into operations_internal.heartbeat default values;

create function public.record_operational_signal(p_signal text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_signal = 'processed' then
    update operations_internal.heartbeat set last_run = clock_timestamp() where singleton;
  elsif p_signal = 'pdf_error' then
    update operations_internal.heartbeat set pdf_error = clock_timestamp() where singleton;
  else
    raise exception 'INVALID_SIGNAL' using errcode='22023';
  end if;
end;
$$;

create function public.get_operation_health() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'worker', coalesce(last_run,installed_at) <= now() - interval '15 minutes',
    'pdf', coalesce(pdf_error >= now() - interval '1 hour',false),
    'queue', exists (
      select 1 from public.notification_outbox
      where deleted_at is null and coalesce(next_attempt_at,created_at) <= now() - interval '15 minutes'
        and ((dispatch_after_commit and status = 'pending' and event_type <> 'activity_virtual_session_reminder')
          or (event_type = 'activity_virtual_session_reminder' and status in ('pending','failed') and attempts < 5))
    )
  ) from operations_internal.heartbeat where singleton
$$;
revoke all on function public.record_operational_signal(text), public.get_operation_health() from public, anon, authenticated;
grant execute on function public.record_operational_signal(text), public.get_operation_health() to service_role;
