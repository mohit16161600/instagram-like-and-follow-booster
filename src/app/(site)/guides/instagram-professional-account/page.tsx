import Link from 'next/link'
import GuideArticle from '@/components/features/guides/GuideArticle'
import { ROUTES } from '@/lib/constants/routes'
import { guideMetadata } from '@/lib/guides'

export const metadata = guideMetadata('instagram-professional-account')

export default function ProfessionalAccountGuide() {
  return (
    <GuideArticle slug="instagram-professional-account">
      <p>
        <strong>
          In the Instagram app, go to Settings and activity, then Account type and tools, then Switch to professional
          account.
        </strong>{' '}
        It is free and takes about a minute. If an app needs your account linked to a Facebook Page, as ours does, the
        second half of this guide covers that.
      </p>

      <h2>Before you switch</h2>
      <ul>
        <li>
          <strong>Your account becomes public.</strong> Professional accounts cannot be private.
        </li>
        <li>
          <strong>Your posts and followers stay.</strong> Nothing is deleted.
        </li>
        <li>
          <strong>You can switch back,</strong> but the insights you collected are erased when you do.
        </li>
      </ul>

      <h2>Creator or Business?</h2>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Creator and Business compared">
        <table>
          <thead>
            <tr>
              <td />
              <th scope="col">Creator</th>
              <th scope="col">Business</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Made for</th>
              <td>People who post as themselves</td>
              <td>Shops, brands and services</td>
            </tr>
            <tr>
              <th scope="row">Music in Reels</th>
              <td>
                <a href="https://buffer.com/resources/instagram-account-type/">Full library</a>
              </td>
              <td>Only tracks cleared for commercial use</td>
            </tr>
            <tr>
              <th scope="row">Insights</th>
              <td>Yes</td>
              <td>Yes</td>
            </tr>
            <tr>
              <th scope="row">Works with InstaExchange</th>
              <td>Yes</td>
              <td>Yes</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Not sure? If trending songs matter to you, choose Creator. You can change it later.</p>

      <h2>Switch in the app</h2>
      <ol>
        <li>Open your profile and tap the menu at the top right.</li>
        <li>
          Under <strong>For professionals</strong>, tap <strong>Account type and tools</strong>.
        </li>
        <li>
          Tap <strong>Switch to professional account</strong>.
        </li>
        <li>Pick a category that describes you.</li>
        <li>
          Choose <strong>Creator</strong> or <strong>Business</strong>, then finish the steps.
        </li>
      </ol>
      <p>
        Menu names move around between app versions. If yours look different,{' '}
        <a href="https://help.instagram.com/502981923235522">Instagram&apos;s help page</a> has the current ones.
      </p>

      <h2>Link your Facebook Page</h2>
      <p>
        You need a Facebook <strong>Page</strong>, not only a Facebook profile, and you need full control of it. If you do
        not have one, you can create it during these steps.
      </p>
      <ol>
        <li>
          On your Instagram profile, tap <strong>Edit profile</strong>.
        </li>
        <li>
          Under <strong>Public business information</strong>, tap <strong>Page</strong>.
        </li>
        <li>
          Tap <strong>Connect or create</strong>, then <strong>Continue</strong>.
        </li>
        <li>Log in to the Facebook account that controls the Page.</li>
        <li>Pick the Page and confirm. Its name now shows under Edit profile.</li>
      </ol>

      <h2>It does not show up? Check these</h2>
      <ul>
        <li>
          <strong>You linked your profile, not your Page.</strong> Accounts Center joins your personal Facebook profile to
          Instagram. That is a different link. Do the steps above as well.
        </li>
        <li>
          <strong>You are logged in to the wrong Facebook account.</strong> Log out of Facebook in the browser and log in
          with the one that controls the Page.
        </li>
        <li>
          <strong>You have only partial access to the Page.</strong> Ask the owner for full control.
        </li>
        <li>
          <strong>The Page is linked to another Instagram account.</strong> Each Page takes one. Disconnect the old one
          first.
        </li>
        <li>
          <strong>You left a box unticked.</strong> When an app connects, Facebook lists your Pages and Instagram accounts.
          Tick the ones you want to use. If you missed one, connect again.
        </li>
      </ul>

      <h2>Then connect it here</h2>
      <p>
        Open your <Link href={ROUTES.PROFILE}>InstaExchange profile</Link> and press <strong>Connect Instagram</strong>. You
        log in on Facebook&apos;s own page, so we never see your password. What we can read, and how to remove it again,
        is on the <Link href={ROUTES.PRIVACY}>privacy page</Link>.
      </p>
    </GuideArticle>
  )
}
