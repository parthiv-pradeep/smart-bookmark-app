import { createClient } from '@/lib/supabase/server'
import SignOutButton from '@/components/SignOutButton'
import { redirect } from 'next/navigation'
import Dashboard from '@/components/Dashboard'

export default async function Home() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50">
      <header className="w-full bg-white shadow-sm py-4 px-6 fixed top-0 left-0 right-0 z-10 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Smart Bookmark App</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-sm font-bold text-indigo-600">
              {user.email?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm text-gray-600 hidden sm:inline">{user.email}</span>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main className="w-full pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Welcome back!
          </h2>
          <p className="mt-4 text-lg text-gray-500">
            Manage your bookmarks efficiently and access them anywhere.
          </p>
        </div>

        <Dashboard />
      </main>
    </div>
  );
}
