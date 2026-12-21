create schema certificate_internal;
grant usage on schema certificate_internal to authenticated;

create function certificate_internal.pdf_belongs_to(p_certificate_id uuid, p_path text)
returns boolean language sql immutable set search_path = ''
as $$
  select coalesce(p_path ~ ('^issued/' || p_certificate_id::text || '/[A-Za-z0-9][A-Za-z0-9._-]*[.]pdf$'), false);
$$;

create index certificates_referenced_pdf_idx on public.certificates(file_path)
where deleted_at is null and file_path is not null;

create function certificate_internal.is_pdf_referenced(p_path text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.certificates
    where file_path = p_path and deleted_at is null);
$$;

create function certificate_internal.may_remove_object(p_path text)
returns boolean language plpgsql volatile security definer set search_path = ''
as $$
begin
  -- Share the path lock with finalization so cleanup cannot race attachment.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_path, 5122026));
  return not certificate_internal.is_pdf_referenced(p_path);
end;
$$;

create function certificate_internal.guard_pdf_binding()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.file_path is null or new.file_path is not distinct from old.file_path then
    return new;
  end if;
  if not certificate_internal.pdf_belongs_to(new.id, new.file_path) then
    raise exception 'INVALID_CERTIFICATE_FILE_PATH' using errcode = '22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.file_path, 5122026));
  if not exists (
    select 1 from storage.objects where bucket_id = 'certificates' and name = new.file_path
  ) then
    raise exception 'CERTIFICATE_PDF_NOT_FOUND' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- New certificates start without a PDF. All issuance and replacement operations
-- attach the file through UPDATE, including the legacy and course finalizers.
create trigger zz_guard_certificate_pdf_binding before update of file_path on public.certificates
for each row execute function certificate_internal.guard_pdf_binding();

-- Restrictive policies also apply when one of the older permissive rules grants
-- access (including full admins). Uploads must use a new object, never upsert.
create policy certificate_pdfs_append_only on storage.objects as restrictive for update to authenticated
using (
  bucket_id <> 'certificates' or (name not like 'issued/%' and not certificate_internal.is_pdf_referenced(name))
)
with check (
  bucket_id <> 'certificates' or (name not like 'issued/%' and not certificate_internal.is_pdf_referenced(name))
);

create policy certificate_pdfs_protect_references on storage.objects as restrictive for delete to authenticated
using (bucket_id <> 'certificates' or certificate_internal.may_remove_object(name));

create or replace function public.get_public_certificate_file(p_access_token text)
returns text language sql stable security definer set search_path = ''
as $$
  select c.file_path from public.certificates c
  where c.access_token::text = lower(btrim(p_access_token))
    and c.status = 'issued' and c.deleted_at is null
    and public.is_activity_certificate_visible(c.id)
    and certificate_internal.pdf_belongs_to(c.id, c.file_path)
    and exists (select 1 from storage.objects o where o.bucket_id = 'certificates' and o.name = c.file_path)
  limit 1;
$$;

revoke all on function certificate_internal.pdf_belongs_to(uuid, text),
  certificate_internal.guard_pdf_binding(),
  certificate_internal.is_pdf_referenced(text),
  certificate_internal.may_remove_object(text) from public, anon, authenticated;
grant execute on function certificate_internal.is_pdf_referenced(text),
  certificate_internal.may_remove_object(text) to authenticated;
revoke execute on function public.get_public_certificate_file(text) from public, anon, authenticated;
grant execute on function public.get_public_certificate_file(text) to service_role;
