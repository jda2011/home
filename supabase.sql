-- 프로필 테이블 생성
create table if not exists public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text unique not null,
    name text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS 보안 설정 활성화
alter table public.profiles enable row level security;

-- 누구나 프로필을 읽을 수 있도록 정책 설정
create policy "Public profiles are viewable by everyone." on public.profiles
    for select using (true);

-- 사용자가 자신의 프로필을 생성할 수 있도록 정책 설정
create policy "Users can insert their own profile." on public.profiles
    for insert with check (auth.uid() = id);
