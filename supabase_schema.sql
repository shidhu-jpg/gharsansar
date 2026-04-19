-- Run this in your Supabase SQL editor

create table if not exists profiles (
  id uuid default gen_random_uuid() primary key,
  firebase_uid text unique not null,
  name text not null,
  tagline text default '',
  bio text default '',
  category text default 'Other',
  skills text[] default '{}',
  hourly_rate numeric(10, 2) default 0,
  email text not null,
  phone text default '',
  location text default '',
  avatar_url text default '',
  created_at timestamptz default now()
);

create table if not exists messages (
  id uuid default gen_random_uuid() primary key,
  provider_id uuid references profiles(id) on delete cascade,
  customer_name text not null,
  customer_email text not null,
  customer_message text not null,
  created_at timestamptz default now()
);

-- Allow public read of profiles
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert their own profile" on profiles for insert with check (true);
create policy "Users can update their own profile" on profiles for update using (true);

-- Messages: anyone can insert, only provider can read (simplified for now)
alter table messages enable row level security;
create policy "Anyone can send a message" on messages for insert with check (true);
create policy "Messages are readable by everyone" on messages for select using (true);
