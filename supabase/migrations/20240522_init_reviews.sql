-- Create reviews table
create table if not exists reviews (
  id bigint primary key,
  rating integer,
  title text,
  content text,
  author text,
  date timestamp with time zone,
  helpful_votes integer,
  verified_purchase boolean
);

-- Enable RLS
alter table reviews enable row level security;

-- Create policy to allow public read access
drop policy if exists "Allow public read access" on reviews;
create policy "Allow public read access"
  on reviews for select
  using (true);

-- Create policy to allow public insert access
drop policy if exists "Allow public insert access" on reviews;
create policy "Allow public insert access"
  on reviews for insert
  with check (true);

-- Create policy to allow public update access (required for upsert)
drop policy if exists "Allow public update access" on reviews;
create policy "Allow public update access"
  on reviews for update
  using (true)
  with check (true);
