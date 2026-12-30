import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { updateProfile } from '@/lib/actions/profile'
import InstagramConnect from '@/components/features/user/InstagramConnect'
import { ROUTES } from '@/lib/constants/routes'

export const metadata: Metadata = { title: 'Profile' }

type ProfilePageProps = {
  searchParams?: Promise<{ instagram?: string; profile?: string; message?: string }>
}

async function saveProfile(formData: FormData) {
  'use server'
  const { error } = await updateProfile(formData)
  const outcome = new URLSearchParams(error ? { profile: 'error', message: error } : { profile: 'saved' })
  redirect(`${ROUTES.PROFILE}?${outcome}`)
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const supabase = await createClient()
  const params = await searchParams
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('users')
    .select('instagram_username, profile_link, instagram_ig_user_id, instagram_connected_at')
    .eq('id', user.id)
    .single()

  const isConnected = Boolean(profile?.instagram_ig_user_id)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="display text-4xl sm:text-5xl">Profile</h1>
        <p className="mt-3 text-lg break-all text-muted">{user.email}</p>
      </div>

      {params?.instagram === 'connected' && (
        <p role="status" className="notice notice-success">
          Instagram connected. You can earn points and create tasks now.
        </p>
      )}

      {params?.instagram === 'error' && (
        <p role="alert" className="notice notice-error">
          {params.message || 'Instagram connection failed.'}
        </p>
      )}

      {params?.profile === 'saved' && (
        <p role="status" className="notice notice-success">
          Profile saved.
        </p>
      )}

      {params?.profile === 'error' && (
        <p role="alert" className="notice notice-error">
          {params.message || 'Profile could not be saved.'}
        </p>
      )}

      <InstagramConnect
        connected={isConnected}
        username={profile?.instagram_username ?? null}
        connectedAt={profile?.instagram_connected_at ?? null}
      />

      <form action={saveProfile} className="card space-y-6 p-6 sm:p-9">
        <div>
          <h2 className="display text-xl">Public details</h2>
          <p className="mt-2 text-muted">
            {isConnected ? 'Taken from your connected Instagram account.' : 'Fill these in until you connect Instagram.'}
          </p>
        </div>

        <div>
          <label htmlFor="instagram_username" className="label">
            Instagram username
          </label>
          <input
            type="text"
            name="instagram_username"
            id="instagram_username"
            defaultValue={profile?.instagram_username ?? ''}
            readOnly={isConnected}
            autoCapitalize="none"
            autoCorrect="off"
            className="field mt-2"
            placeholder="yourname"
            required
          />
        </div>

        <div>
          <label htmlFor="profile_link" className="label">
            Profile link
          </label>
          <input
            type="url"
            name="profile_link"
            id="profile_link"
            defaultValue={profile?.profile_link ?? ''}
            readOnly={isConnected}
            className="field mt-2"
            placeholder="https://www.instagram.com/yourname/"
            required
          />
        </div>

        {!isConnected && (
          <button type="submit" className="btn btn-primary btn-lg w-full sm:w-auto">
            Save profile
          </button>
        )}
      </form>
    </div>
  )
}
