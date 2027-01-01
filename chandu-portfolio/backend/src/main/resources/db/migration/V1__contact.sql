create table contact_submission(id uuid primary key, submitted timestamptz not null, payload bytea not null);
create index contact_submitted on contact_submission(submitted);
