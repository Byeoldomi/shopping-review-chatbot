-- Create policies to allow public access for all operations (required for demo/test upsert)
-- We use 'all' to cover insert, select, update, and delete in one go for simplicity in this setup.

drop policy if exists "Allow public read access" on reviews;
drop policy if exists "Allow public insert access" on reviews;
drop policy if exists "Allow public update access" on reviews;
drop policy if exists "Allow public all access" on reviews;

create policy "Allow public all access"
  on reviews for all
  using (true)
  with check (true);
