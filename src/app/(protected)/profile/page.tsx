import { createClient } from '@/lib/supabase/server'
import { updateProfile } from '@/lib/actions/profile'
import InstagramConnect from '@/components/features/user/InstagramConnect'
import { Link as LinkIcon, Save } from 'lucide-react'

type ProfilePageProps = {
  searchParams?: Promise<{ instagram?: string; message?: string }>
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const supabase = await createClient()
  const params = await searchParams
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let profile = {
    instagram_username: '',
    profile_link: '',
    instagram_ig_user_id: null as string | null,
    instagram_connected_at: null as string | null,
  }

  if (user) {
    const { data } = await supabase
      .from('users')
      .select('instagram_username, profile_link, instagram_ig_user_id, instagram_connected_at')
      .eq('id', user.id)
      .single()
    if (data) {
      profile = { ...profile, ...data }
    }
  }

  const instagramConnected = Boolean(profile.instagram_ig_user_id)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-950">Profile settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Connect Instagram for API-verified tasks. Manual username is used only when Instagram is not connected yet.
        </p>
      </div>

      {params?.instagram === 'connected' && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          Instagram connected successfully. You can now earn and create verified tasks.
        </div>
      )}

      {params?.instagram === 'error' && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
          {params.message ? decodeURIComponent(params.message) : 'Instagram connection failed.'}
        </div>
      )}

      <InstagramConnect
        connected={instagramConnected}
        username={profile.instagram_username}
        connectedAt={profile.instagram_connected_at}
      />

      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-0 md:grid-cols-[0.95fr_1.05fr]">
          <div className="border-b border-slate-200 bg-sky-50 px-6 py-8 md:border-b-0 md:border-r">
            <h3 className="text-xl font-semibold leading-6 text-slate-950">Profile details</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {instagramConnected
                ? 'Username and link are synced from your connected Instagram account.'
                : 'Add details manually until you connect Instagram above.'}
            </p>
          </div>
          <div className="px-6 py-8">
            <form
              action={async (formData) => {
                'use server'
                await updateProfile(formData)
              }}
            >
              <div className="grid grid-cols-6 gap-6">
                <div className="col-span-6">
                  <label htmlFor="instagram_username" className="block text-sm font-medium text-slate-800">
                    Instagram Username
                  </label>
                  <div className="mt-2 flex rounded-2xl shadow-sm">
                    <span className="inline-flex items-center rounded-l-2xl border border-r-0 border-slate-300 bg-slate-50 px-4 text-sm text-slate-500">
                      @
                    </span>
                    <input
                      type="text"
                      name="instagram_username"
                      id="instagram_username"
                      defaultValue={profile.instagram_username || ''}
                      readOnly={instagramConnected}
                      className="block w-full min-w-0 flex-1 rounded-none rounded-r-2xl border border-slate-300 px-4 py-3 text-sm text-slate-950 outline-none read-only:bg-slate-100 focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                      placeholder="username"
                      required
                    />
                  </div>
                </div>

                <div className="col-span-6">
                  <label htmlFor="profile_link" className="block text-sm font-medium text-slate-800">
                    Instagram Profile Link
                  </label>
                  <div className="relative mt-2 rounded-2xl shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <LinkIcon className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="url"
                      name="profile_link"
                      id="profile_link"
                      defaultValue={profile.profile_link || ''}
                      readOnly={instagramConnected}
                      className="block w-full rounded-2xl border border-slate-300 py-3 pl-11 pr-4 text-sm text-slate-950 outline-none read-only:bg-slate-100 focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                      placeholder="https://instagram.com/username"
                      required
                    />
                  </div>
                </div>
              </div>
              {!instagramConnected && (
                <div className="mt-8">
                  <button
                    type="submit"
                    className="inline-flex justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Save Profile
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
