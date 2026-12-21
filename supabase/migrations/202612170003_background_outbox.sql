-- Existing pending messages require a deliberate administrative decision.
alter table public.notification_outbox add column dispatch_after_commit boolean not null default false;
alter table public.notification_outbox alter column dispatch_after_commit set default true;

create index notification_pending_dispatch_idx on public.notification_outbox (created_at, id)
where dispatch_after_commit and status = 'pending' and deleted_at is null
  and event_type <> 'activity_virtual_session_reminder';
