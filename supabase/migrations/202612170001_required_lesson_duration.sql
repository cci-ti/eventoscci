-- Allow older courses to be corrected in the editor without inventing durations.
-- NOT VALID skips the initial scan but enforces every new or edited lesson.
alter table public.lessons add constraint lessons_published_required_duration
  check (deleted_at is not null or not is_published or not is_required
         or (duration_seconds is not null and duration_seconds > 0)) not valid;
