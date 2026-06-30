-- Enable pgvector extension
create extension if not exists vector;

-- Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  study_streak integer default 0,
  last_active date,
  created_at timestamptz default now()
);

-- Subjects table
create table public.subjects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  description text,
  color text default '#6366f1',
  exam_date date,
  progress integer default 0,
  created_at timestamptz default now()
);

-- Documents table
create table public.documents (
  id uuid default gen_random_uuid() primary key,
  subject_id uuid references public.subjects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  type text not null, -- 'pdf', 'image', 'text', 'ppt'
  storage_path text,
  raw_text text,
  page_count integer,
  size_bytes integer,
  processed boolean default false,
  created_at timestamptz default now()
);

-- Document chunks for RAG
create table public.document_chunks (
  id uuid default gen_random_uuid() primary key,
  document_id uuid references public.documents(id) on delete cascade not null,
  subject_id uuid references public.subjects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  chunk_index integer not null,
  embedding vector(768),
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Create index for vector similarity search
create index on public.document_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- Study plans
create table public.study_plans (
  id uuid default gen_random_uuid() primary key,
  subject_id uuid references public.subjects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  plan_type text not null, -- '7-day', '30-day', 'custom'
  content jsonb not null,
  created_at timestamptz default now()
);

-- Generated content (notes, quizzes, viva)
create table public.generated_content (
  id uuid default gen_random_uuid() primary key,
  subject_id uuid references public.subjects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content_type text not null, -- 'notes', 'quiz', 'viva', 'summary', 'flashcards'
  title text not null,
  content jsonb not null,
  created_at timestamptz default now()
);

-- Chat history
create table public.chat_messages (
  id uuid default gen_random_uuid() primary key,
  subject_id uuid references public.subjects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  role text not null, -- 'user' | 'assistant'
  content text not null,
  sources jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.study_plans enable row level security;
alter table public.generated_content enable row level security;
alter table public.chat_messages enable row level security;

create policy "Users own their profile" on public.profiles for all using (auth.uid() = id);
create policy "Users own their subjects" on public.subjects for all using (auth.uid() = user_id);
create policy "Users own their documents" on public.documents for all using (auth.uid() = user_id);
create policy "Users own their chunks" on public.document_chunks for all using (auth.uid() = user_id);
create policy "Users own their plans" on public.study_plans for all using (auth.uid() = user_id);
create policy "Users own their generated content" on public.generated_content for all using (auth.uid() = user_id);
create policy "Users own their chat messages" on public.chat_messages for all using (auth.uid() = user_id);

-- Function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Vector similarity search function
create or replace function match_document_chunks(
  query_embedding vector(768),
  match_subject_id uuid,
  match_user_id uuid,
  match_count int default 5,
  match_threshold float default 0.7
)
returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    dc.id,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  where
    dc.subject_id = match_subject_id
    and dc.user_id = match_user_id
    and 1 - (dc.embedding <=> query_embedding) > match_threshold
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;
