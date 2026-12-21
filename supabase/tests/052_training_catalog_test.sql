begin;
select plan(6);

insert into public.activity_contacts (id,label,contact_name,whatsapp_phone)
values ('ae520000-0000-4000-8000-000000000099','Contacto de prueba','Pruebas','930000052');
insert into public.activities (id,contact_id,type,title,slug,description,modality,is_free,certificate_mode,status,published_at,is_listed)
select ('ae520000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
  'ae520000-0000-4000-8000-000000000099','training','CCI52_TEST '||n,'cci52-test-'||n,
  'Capacitación de prueba','virtual',true,'none','published',now() - (16-n)*interval '1 day',true
from generate_series(1,15) n;
insert into public.activity_dates (activity_id,starts_at)
select ('ae520000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
  case when n=1 then '2099-03-11 02:00:00+00'::timestamptz
    when n=2 then '2099-03-11 05:00:00+00'::timestamptz
    when n=14 then now()-interval '1 day'
    when n=15 then now()-interval '11 days'
    else '2099-03-12'::timestamptz + n*interval '1 day' end
from generate_series(1,15) n;

set local role anon;
select is(public.get_public_training_page(p_query=>'CCI52_TEST')->>'total','14','ten day history window');
select is(public.get_public_training_page(p_query=>'CCI52_TEST')#>>'{activity_ids,0}','ae520000-0000-4000-8000-000000000001','oldest publication starts first');
select is(public.get_public_training_page(p_page=>2,p_query=>'CCI52_TEST')#>>'{activity_ids,0}','ae520000-0000-4000-8000-000000000013','page two follows the first twelve');
select is(public.get_public_training_page(p_page=>2,p_query=>'CCI52_TEST')#>>'{activity_ids,1}','ae520000-0000-4000-8000-000000000014','ended training follows upcoming sessions');
select is(public.get_public_training_page(p_date=>'2099-03-11',p_query=>'CCI52_TEST')->>'total','12','filter precedes count and pagination');
select is(public.get_public_training_page(p_date=>'2099-03-11',p_query=>'CCI52_TEST')#>>'{activity_ids,0}','ae520000-0000-4000-8000-000000000002','midnight in Lima included, preceding night excluded');
reset role;
select * from finish(true);
rollback;
