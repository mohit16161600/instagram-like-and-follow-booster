import type { Metadata } from 'next'
import Link from 'next/link'
import { APP_NAME, CONTACT_URL } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'

export const metadata: Metadata = {
  title: 'Privacy',
  description: `What ${APP_NAME} stores about you, what it reads from Instagram, who else handles it, and how to have it deleted.`,
}

/** Describes what the code really does. If you store or read something new, change this page too. */
export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-24 sm:px-6 lg:pt-12">
      <h1 className="display text-4xl sm:text-6xl">Privacy</h1>
      <p className="mt-6 text-sm text-muted">
        Updated <time dateTime="2027-01-01">1 January 2027</time>
      </p>

      <div className="article mt-10">
        <p>
          We store what the exchange needs to work and nothing for advertising. There are no ads and no tracking tools on
          this site, and we do not sell your data.
        </p>

        <h2>What we store</h2>
        <ul>
          <li>
            <strong>Your account:</strong> email address, points, and the date you joined. There is no password, because you
            log in with a code.
          </li>
          <li>
            <strong>Your profile:</strong> your Instagram username and profile link.
          </li>
          <li>
            <strong>Your activity:</strong> the tasks you create, the tasks you do, and the result of each check,
            including the like or follower count before and after.
          </li>
        </ul>

        <h2>What we read from Instagram</h2>
        <p>
          You do not connect your account, and we never ask for your password. When you create a task, and each time someone
          does it, we read public numbers through Meta: your follower count, or the links and like counts of your latest
          posts. We cannot see who liked a post or who follows you.
        </p>
        <p>We cannot post, like, comment, follow or send messages from your account.</p>

        <h2>What other people see</h2>
        <p>
          Members who get your task see your Instagram username and the link you gave. Other members never see your email
          address. The people who run the site can.
        </p>

        <h2>Who else handles it</h2>
        <ul>
          <li>
            <strong>Supabase</strong> stores the database and handles login.
          </li>
          <li>
            <strong>Vercel</strong> runs the website and keeps technical logs, which can include your IP address.
          </li>
          <li>
            <strong>Brevo</strong> delivers the login code to your email.
          </li>
          <li>
            <strong>Meta</strong> answers our checks. We send it the username of the account that created the task.
          </li>
        </ul>
        <p>
          When something breaks, we may get an automatic email about the error. It can include your email address, so that we
          can find the problem.
        </p>

        <h2>Cookies</h2>
        <p>One kind only: the cookies that keep you logged in. They are removed when you log out.</p>

        <h2 id="delete">Delete your data</h2>
        <p>
          <a href={CONTACT_URL}>Write to us</a> with the email address you use here. We will delete your account, your tasks
          and your history. You can change your username yourself on your <Link href={ROUTES.PROFILE}>profile page</Link>.
        </p>
      </div>
    </div>
  )
}
