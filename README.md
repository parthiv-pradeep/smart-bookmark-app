# Smart Bookmark App

A modern, fast, and secure bookmark manager built with [Next.js](https://nextjs.org/) and [Supabase](https://supabase.com/).

## Features

-   **User Authentication**: Secure sign-in with Google OAuth via Supabase Auth.
-   **Bookmark Management**: Add, view, delete, and categorize your bookmarks.
-   **Real-time Updates**: Instant synchronization of bookmarks across devices using Supabase Realtime.
-   **Responsive Design**: A clean, mobile-friendly UI built with Tailwind CSS.
-   **Tagging System**: Organize bookmarks with tags for easy retrieval.

## Tech Stack

-   **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Icons**: [Lucide React](https://lucide.dev/)
-   **Backend**: [Supabase](https://supabase.com/) (Postgres, Auth, Realtime)

## Getting Started

### Prerequisites

-   Node.js 18+ installed
-   A Supabase project created

### Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/your-username/smart-bookmark-app.git
    cd smart-bookmark-app
    ```

2.  Install dependencies:

    ```bash
    npm install
    ```

3.  Set up environment variables:

    Create a `.env.local` file in the root directory and add your Supabase credentials:

    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  Run the development server:

    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Database Setup

This project uses Supabase as the backend. You need to set up the `bookmarks` table and enable Row Level Security (RLS).

### Query to create the table:

```sql
create table public.bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  url text not null,
  title text not null,
  description text,
  category text,
  tags text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.bookmarks enable row level security;

-- Create policies
create policy "Users can view their own bookmarks"
on public.bookmarks for select
using (auth.uid() = user_id);

create policy "Users can insert their own bookmarks"
on public.bookmarks for insert
with check (auth.uid() = user_id);

create policy "Users can update their own bookmarks"
on public.bookmarks for update
using (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
on public.bookmarks for delete
using (auth.uid() = user_id);

-- Enable Realtime
alter publication supabase_realtime add table public.bookmarks;
```

## Deployment

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new).

1.  Push your code to a Git repository (GitHub, GitLab, Bitbucket).
2.  Import your project into Vercel.
3.  Add the `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the Environment Variables settings in Vercel.
4.  Deploy!

## License

MIT
