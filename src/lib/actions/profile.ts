'use server'



import { reportProjectIssueWithUserContext } from '@/lib/alerts/report'

import { createClient, createServiceClient } from '@/lib/supabase/server'

import { serviceUnavailableMessage } from '@/lib/errors/user-messages'

import { revalidatePath } from 'next/cache'

import { CACHE_PATHS } from '@/lib/constants/app'

import { isValidInstagramUsername } from '@/lib/validation/instagram'



export async function updateProfile(formData: FormData) {

  const supabase = await createClient()

  const {

    data: { user },

  } = await supabase.auth.getUser()



  if (!user) {

    return { error: 'Not authenticated' }

  }



  const { data: existing } = await supabase

    .from('users')

    .select('instagram_ig_user_id')

    .eq('id', user.id)

    .single()



  if (existing?.instagram_ig_user_id) {

    return {

      error: 'Instagram is connected via OAuth. Disconnect in Profile to edit username manually.',

    }

  }



  const igUsername = String(formData.get('instagram_username') ?? '').trim().replace(/^@+/, '')

  const profileLink = String(formData.get('profile_link') ?? '').trim()



  if (!isValidInstagramUsername(igUsername)) {

    return { error: 'Please enter a valid Instagram username.' }

  }



  try {

    new URL(profileLink)

  } catch {

    return { error: 'Please enter a valid profile URL.' }

  }



  const { error } = await createServiceClient()

    .from('users')

    .update({

      instagram_username: igUsername,

      profile_link: profileLink,

    })

    .eq('id', user.id)



  if (error) {

    reportProjectIssueWithUserContext({

      category: 'profile',

      action: 'updateProfile',

      detail: error.message,

      userMessage: serviceUnavailableMessage(),

    })

    return { error: serviceUnavailableMessage() }

  }



  revalidatePath(CACHE_PATHS.PROFILE)

  revalidatePath(CACHE_PATHS.DASHBOARD)

  return { success: true }

}


