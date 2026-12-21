begin;
select plan(17);

insert into auth.users(id,email) values
 ('50000000-0000-4000-8000-000000000001','operator50@example.test'),
 ('50000000-0000-4000-8000-000000000002','admin50@example.test');
insert into public.people(id,document_type,document_number,first_names,last_names,email,phone,job_title)
values
 ('50000000-0000-4000-8000-000000000011','dni','50000001','Responsable','Prueba','operator50@example.test','900000001','CCI'),
 ('50000000-0000-4000-8000-000000000012','dni','50000002','Administrador','Prueba','admin50@example.test','900000002','CCI'),
 ('50000000-0000-4000-8000-000000000013','dni','50000003','Participante','Prueba','participant50@example.test','900000003','Prueba');
insert into public.user_accounts(user_id,person_id,role) values
 ('50000000-0000-4000-8000-000000000001','50000000-0000-4000-8000-000000000011','operator'),
 ('50000000-0000-4000-8000-000000000002','50000000-0000-4000-8000-000000000012','administrator');
insert into public.activity_contacts(id,label,contact_name,whatsapp_phone) values
 ('50000000-0000-4000-8000-000000000020','Contacto 50','CCI','900000000');
insert into public.internal_contact_accounts(contact_id,user_id) values
 ('50000000-0000-4000-8000-000000000020','50000000-0000-4000-8000-000000000001');
insert into public.activities(id,type,title,slug,description,modality,is_free,status,contact_id) values
 ('50000000-0000-4000-8000-000000000030','training','Capacitación 50','prueba-pdf-50','Prueba','virtual',true,'draft','50000000-0000-4000-8000-000000000020'),
 ('50000000-0000-4000-8000-000000000031','training','Otra capacitación 50','otra-prueba-pdf-50','Prueba','virtual',true,'draft',null);
insert into public.registrations(id,activity_id,person_id,registration_code,job_title_snapshot) values
 ('50000000-0000-4000-8000-000000000040','50000000-0000-4000-8000-000000000030','50000000-0000-4000-8000-000000000013','CCI-PDF50-1','Prueba'),
 ('50000000-0000-4000-8000-000000000041','50000000-0000-4000-8000-000000000031','50000000-0000-4000-8000-000000000013','CCI-PDF50-2','Prueba');
-- The foreign reference simulates pre-migration metadata, not a new attachment.
insert into public.certificates(id,person_id,template_id,registration_id,certificate_type,certificate_code,
 participant_name_snapshot,title_snapshot,condition_snapshot,academic_hours_snapshot,file_path,access_token) values
 ('50000000-0000-4000-8000-000000000050','50000000-0000-4000-8000-000000000013','c5000000-0000-4000-8000-000000000001','50000000-0000-4000-8000-000000000040','activity','CCI-PDF50-1','Participante Prueba','Capacitación 50','Participó',1,null,'50000000-0000-4000-8000-000000000060'),
 ('50000000-0000-4000-8000-000000000051','50000000-0000-4000-8000-000000000013','c5000000-0000-4000-8000-000000000001','50000000-0000-4000-8000-000000000041','activity','CCI-PDF50-2','Participante Prueba','Otra capacitación 50','Participó',1,'issued/50000000-0000-4000-8000-000000000050/legacy-foreign.pdf','50000000-0000-4000-8000-000000000061');
insert into storage.objects(bucket_id,name)
values ('certificates','issued/50000000-0000-4000-8000-000000000050/legacy-foreign.pdf');

select ok(not certificate_internal.pdf_belongs_to('50000000-0000-4000-8000-000000000050',
 'issued/50000000-0000-4000-8000-000000000050/subfolder/primary.pdf'),'only a single PDF filename is allowed');
select ok(not certificate_internal.pdf_belongs_to('50000000-0000-4000-8000-000000000050',
 'issued/50000000-0000-4000-8000-000000000050/primary.png'),'objects must have PDF filenames');

set local role authenticated;
select set_config('request.jwt.claim.role','authenticated',true);
select set_config('request.jwt.claim.sub','50000000-0000-4000-8000-000000000001',true);
select throws_ok($$select public.finalize_activity_certificate('50000000-0000-4000-8000-000000000050',
 'issued/50000000-0000-4000-8000-000000000051/foreign.pdf','https://example.test')$$,
 '22023','INVALID_CERTIFICATE_FILE_PATH','finalization rejects a path for a different certificate');
select throws_ok($$select public.finalize_activity_certificate('50000000-0000-4000-8000-000000000050',
 'issued/50000000-0000-4000-8000-000000000050/missing.pdf','https://example.test')$$,
 'P0001','CERTIFICATE_PDF_NOT_FOUND','finalization requires an existing object');
select is((select file_path from public.certificates where id='50000000-0000-4000-8000-000000000050'),
 null::text,'rejected files are not attached');
select lives_ok($$insert into storage.objects(bucket_id,name) values
 ('certificates','issued/50000000-0000-4000-8000-000000000050/primary.pdf')$$,'operator can append a file for own certificate');
select lives_ok($$select public.finalize_activity_certificate('50000000-0000-4000-8000-000000000050',
 'issued/50000000-0000-4000-8000-000000000050/primary.pdf','https://example.test')$$,'operator can finalize own stored file');
with changed as (update storage.objects set metadata='{"revision":"forbidden"}'
 where bucket_id='certificates' and name='issued/50000000-0000-4000-8000-000000000050/primary.pdf' returning 1)
select is((select count(*) from changed),0::bigint,'operator cannot overwrite live PDF');
-- Emulate the Storage API for these synthetic rows only. Keep RLS active
-- for both users. The entire test is rolled back on the ephemeral instance.
set local storage.allow_delete_query = 'true';
with removed as (delete from storage.objects
 where bucket_id='certificates' and name='issued/50000000-0000-4000-8000-000000000050/primary.pdf' returning 1)
select is((select count(*) from removed),0::bigint,'operator cannot delete live PDF');
select set_config('request.jwt.claim.sub','50000000-0000-4000-8000-000000000002',true);
with removed as (delete from storage.objects
 where bucket_id='certificates' and name='issued/50000000-0000-4000-8000-000000000050/primary.pdf' returning 1)
select is((select count(*) from removed),0::bigint,'legacy admin policy cannot bypass protection');
select lives_ok($$insert into storage.objects(bucket_id,name) values
 ('certificates','issued/50000000-0000-4000-8000-000000000050/detached.pdf')$$,'a new attempt stays independently writable');
with removed as (delete from storage.objects
 where bucket_id='certificates' and name='issued/50000000-0000-4000-8000-000000000050/detached.pdf' returning 1)
select is((select count(*) from removed),1::bigint,'unattached attempt can be cleaned up');
set local storage.allow_delete_query = 'false';
select is((select count(*) from public.notification_outbox where related_entity_id='50000000-0000-4000-8000-000000000050'),
 1::bigint,'only valid finalization creates a notification');
reset role;

set local role service_role;
select is(public.get_public_certificate_file('50000000-0000-4000-8000-000000000060'),
 'issued/50000000-0000-4000-8000-000000000050/primary.pdf','public download resolves only the attached PDF');
select is(public.get_public_certificate_file('50000000-0000-4000-8000-000000000061'),
 null::text,'public download rejects a historic foreign reference');
select is(public.get_public_certificate_file(gen_random_uuid()::text),
 null::text,'unknown download token resolves nothing');
reset role;
select ok(not has_function_privilege('authenticated','public.get_public_certificate_file(text)','execute'),
 'download path resolution stays server-only');

select * from finish();
rollback;
