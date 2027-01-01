create table if not exists ai.chunk(section text not null, digest text not null, body text not null, embedding public.vector, primary key(section,digest));
create table if not exists ai.budget(day date primary key, used int not null);
