-- Keep one immutable object key across parallel requests, timeouts and retries.
create table certificate_internal.course_pdf_reservations (
  certificate_id uuid primary key references public.certificates(id) on delete cascade,
  file_path text not null unique,
  created_at timestamptz not null default now()
);
revoke all on certificate_internal.course_pdf_reservations from public, anon, authenticated;

create function public.reserve_course_pdf(p_certificate_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  bound_path text;
  reserved_path text;
begin
  select file_path into bound_path from public.certificates
    where id = p_certificate_id and certificate_type = 'course'
      and status = 'issued' and deleted_at is null for update;
  if not found then raise exception 'CERTIFICATE_NOT_AVAILABLE'; end if;
  if bound_path is not null then
    return jsonb_build_object('path', bound_path, 'bound', true, 'uploaded', true);
  end if;
  insert into certificate_internal.course_pdf_reservations (certificate_id, file_path)
    values (p_certificate_id, 'issued/' || p_certificate_id || '/' || gen_random_uuid() || '.pdf')
    on conflict (certificate_id) do nothing;
  select file_path into strict reserved_path from certificate_internal.course_pdf_reservations
    where certificate_id = p_certificate_id;
  return jsonb_build_object('path', reserved_path, 'bound', false, 'uploaded',
    exists (select 1 from storage.objects where bucket_id = 'certificates' and name = reserved_path));
end;
$$;
revoke execute on function public.reserve_course_pdf(uuid) from public, anon, authenticated;
grant execute on function public.reserve_course_pdf(uuid) to service_role;
