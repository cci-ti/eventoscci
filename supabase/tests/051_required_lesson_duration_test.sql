begin;
select plan(4);

insert into public.courses (id, title, slug, description)
values ('51000000-0000-4000-8000-000000000001', 'Curso de prueba', 'prueba-duracion-051', 'Pruebas de publicación');
insert into public.course_modules (id, course_id, title)
values ('51000000-0000-4000-8000-000000000002', '51000000-0000-4000-8000-000000000001', 'Módulo');

select lives_ok($$
  insert into public.lessons (id, module_id, title, is_required, is_published)
  values ('51000000-0000-4000-8000-000000000003', '51000000-0000-4000-8000-000000000002', 'Borrador', true, false)
$$, 'draft without duration');
select throws_ok($$
  update public.lessons set is_published = true where id = '51000000-0000-4000-8000-000000000003'
$$, '23514', null, 'cannot publish mandatory lesson without duration');
select lives_ok($$
  update public.lessons set is_published = true, is_required = false where id = '51000000-0000-4000-8000-000000000003'
$$, 'optional lesson can be published');
select lives_ok($$
  update public.lessons set is_required = true, duration_seconds = 60 where id = '51000000-0000-4000-8000-000000000003'
$$, 'mandatory lesson with duration');

select * from finish();
rollback;
