begin;
select no_plan();

insert into auth.users(id,email) values
 ('53000000-0000-4000-8000-000000000001','admin53@example.test'),
 ('53000000-0000-4000-8000-000000000002','responsable53@example.test'),
 ('53000000-0000-4000-8000-000000000003','second53@example.test'),
 ('53000000-0000-4000-8000-000000000004','student53@example.test'),
 ('53000000-0000-4000-8000-000000000005','new53@example.test');
insert into public.people(id,document_type,document_number,first_names,last_names,email,phone,job_title)
select replace(id::text,'00000000000','00000000001')::uuid, 'dni', '5300000'||right(id::text,1),
  'Persona '||right(id::text,1), 'Prueba', 'profile-'||email, '953000001', 'Pruebas'
from auth.users where id::text like '53000000-%' and right(id::text,1) <> '5';
insert into public.user_accounts(user_id,person_id,role) values
 ('53000000-0000-4000-8000-000000000001','53000000-0000-4000-8000-000000000011','administrator'),
 ('53000000-0000-4000-8000-000000000002','53000000-0000-4000-8000-000000000012','operator'),
 ('53000000-0000-4000-8000-000000000003','53000000-0000-4000-8000-000000000013','operator'),
 ('53000000-0000-4000-8000-000000000004','53000000-0000-4000-8000-000000000014','student');
insert into public.activity_contacts(id,label,contact_name,whatsapp_phone,email) values
 ('53000000-0000-4000-8000-000000000021','P3 Contacto A','Responsable A','953000021','RESPONSABLE53@example.test'),
 ('53000000-0000-4000-8000-000000000022','P3 Contacto B','Responsable B','953000022',null);
select public.match_internal_contacts();
insert into public.activities (id,type,title,slug,description,modality,is_free,status,contact_id)
values
 ('53000000-0000-4000-8000-000000000031','event','P3 A Vigente','p3-a-vigente','Prueba','virtual',true,'draft','53000000-0000-4000-8000-000000000021'),
 ('53000000-0000-4000-8000-000000000032','training','P3 B Vigente','p3-b-vigente','Prueba','virtual',true,'draft','53000000-0000-4000-8000-000000000022'),
 ('53000000-0000-4000-8000-000000000033','event','P3 A Histórico','p3-a-historico','Prueba','virtual',true,'finished','53000000-0000-4000-8000-000000000021');
insert into public.registrations(id,activity_id,person_id,registration_code,job_title_snapshot) values
 ('53000000-0000-4000-8000-000000000041','53000000-0000-4000-8000-000000000031','53000000-0000-4000-8000-000000000014','CCI-P3-A','Prueba'),
 ('53000000-0000-4000-8000-000000000042','53000000-0000-4000-8000-000000000032','53000000-0000-4000-8000-000000000014','CCI-P3-B','Prueba');

update public.activities set certificate_mode='included', academic_hours=2,
  banner_path='published/banner.png', program_image_paths=array['published/program.png']
where id='53000000-0000-4000-8000-000000000032';
update public.registrations set status='confirmed', confirmed_at=now()
where registration_code in ('CCI-P3-A','CCI-P3-B');
insert into public.attendance(registration_id,status,marked_at) values
 ('53000000-0000-4000-8000-000000000041','pending',null),
 ('53000000-0000-4000-8000-000000000042','attended',now());
insert into public.speakers(id,first_names,last_names,photo_path) values
 ('53000000-0000-4000-8000-000000000050','Ponente','Compartido','published/profile.jpg');
insert into public.activity_speakers(activity_id,speaker_id,role_label) values
 ('53000000-0000-4000-8000-000000000031','53000000-0000-4000-8000-000000000050','Ponente'),
 ('53000000-0000-4000-8000-000000000032','53000000-0000-4000-8000-000000000050','Ponente');
insert into public.courses(id,title,slug,description,is_free,general_price,member_price,status,banner_path) values
 ('53000000-0000-4000-8000-000000000051','Curso de prueba','curso-p3','Prueba de catálogo',true,0,0,'draft','published/course.png');
insert into public.course_instructors(course_id,speaker_id,is_primary) values
 ('53000000-0000-4000-8000-000000000051','53000000-0000-4000-8000-000000000050',true);
insert into public.registrations(activity_id,person_id,registration_code,job_title_snapshot,status,price_snapshot) values
 ('53000000-0000-4000-8000-000000000031','53000000-0000-4000-8000-000000000013','CCI-P3-C','Prueba','pending',45);
insert into storage.objects(bucket_id,name) values
 ('course-banners','published/course.png'),
 ('activity-images','published/banner.png'),('activity-images','published/program.png'),
 ('activity-images','staging/unused.png'),('speaker-images','published/profile.jpg'),
 ('course-banners','historical/unused.webp');

select ok(not has_function_privilege('anon','public.get_work_queue()','execute'),'anonymous denied');
select ok(not has_function_privilege('authenticated','public.get_operation_health()','execute'),'signals stay internal');
select ok(not has_function_privilege('authenticated','public.record_operational_signal(text)','execute'),'cannot forge heartbeat');
set local role authenticated;
select set_config('request.jwt.claim.sub','53000000-0000-4000-8000-000000000002',true);
select ok(public.get_work_queue() @> '[{"id":"53000000-0000-4000-8000-000000000031","attendance":1}]','assigned attendance');
select ok(public.get_work_queue() @> '[{"id":"53000000-0000-4000-8000-000000000031","payments":1}]','payment for assigned activity');
select ok(not public.get_work_queue() @> '[{"id":"53000000-0000-4000-8000-000000000032"}]','other owner excluded');
select throws_ok($$select public.get_catalog_usage('speakers',null)$$,'42501','UNAUTHORIZED','operator cannot list usage');
select throws_ok($$select public.list_unreferenced_images()$$,'42501','UNAUTHORIZED','operator cannot list images');
select set_config('request.jwt.claim.sub','53000000-0000-4000-8000-000000000004',true);
select is(public.get_work_queue(),'[]'::jsonb,'student cannot list tasks');
select set_config('request.jwt.claim.sub','53000000-0000-4000-8000-000000000001',true);
select ok(public.get_work_queue() @> '[{"id":"53000000-0000-4000-8000-000000000032","ready":1}]','admin sees ready certificate');
select is(jsonb_array_length(public.get_catalog_usage('speakers','53000000-0000-4000-8000-000000000050')->'items'),3,'both activities and course listed');
select is(jsonb_array_length(public.get_catalog_usage('contacts','53000000-0000-4000-8000-000000000021')->'items'),2,'contact usage includes history');
select ok(public.list_unreferenced_images()->'items' @> '[{"name":"staging/unused.png","temporary":true},{"name":"historical/unused.webp","temporary":false}]','unused images listed');
select ok(public.list_unreferenced_images()::text not like '%published/%','exclude all four references');
reset role;
update operations_internal.heartbeat set installed_at=now()-interval '16 minutes',last_run=null,pdf_error=null;
insert into public.notification_outbox(event_type,recipient_email,created_at,next_attempt_at,dispatch_after_commit) values
 ('test53','delivery@example.test',now()-interval '1 day',now()+interval '1 hour',true),
 ('test53','old@example.test',now()-interval '1 day',null,false);
set local role service_role;
select is(public.get_operation_health(),'{"queue":false,"worker":true,"pdf":false}'::jsonb,'stalled worker, no delayed mail');
select public.record_operational_signal('processed');
select public.record_operational_signal('pdf_error');
update public.notification_outbox set next_attempt_at=now()-interval '16 minutes' where event_type='test53' and dispatch_after_commit;
select is(public.get_operation_health(),'{"queue":true,"worker":false,"pdf":true}'::jsonb,'worker recovered, delayed mail and PDF error');
reset role;
update operations_internal.heartbeat set pdf_error=now()-interval '61 minutes';
select is(public.get_operation_health()->>'pdf','false','PDF alert expires');
select * from finish();
rollback;
