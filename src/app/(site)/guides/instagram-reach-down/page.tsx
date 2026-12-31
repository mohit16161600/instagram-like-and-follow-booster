import Link from 'next/link'
import GuideArticle from '@/components/features/guides/GuideArticle'
import { guideMetadata, guidePath } from '@/lib/guides'

export const metadata = guideMetadata('instagram-reach-down')

export default function ReachDownGuide() {
  return (
    <GuideArticle slug="instagram-reach-down">
      <p>
        <strong>
          Open Account status in your Instagram settings first. Then check whether you lost followers or non-followers from
          your reach.
        </strong>{' '}
        Those two answers tell you which of the fixes below is yours. Changing your posting time or hashtags before you
        know is guessing.
      </p>

      <h2>1. Make sure it really fell</h2>
      <p>
        One quiet post proves nothing. Instagram itself says{' '}
        <a href="https://creators.instagram.com/blog/instagram-recommendations-eligibility-tips-creators">
          changes in reach are common
        </a>
        . In your insights, compare the last 30 days with the 30 days before. Also count your posts in both periods. If you
        posted half as often, you have found the reason.
      </p>
      <p>You need a <Link href={guidePath('instagram-professional-account')}>professional account</Link> to see insights.</p>

      <h2>2. Check Account status</h2>
      <p>
        It shows whether Instagram removed something of yours, and whether your posts may be recommended to people who do
        not follow you. If something is marked, you can delete the post or ask for another review there.
      </p>
      <p>
        This is the closest thing to a “shadowban” check. When an account cannot be recommended, its followers still see
        its posts, but new people mostly do not.
      </p>

      <h2>3. See who you lost</h2>
      <p>In insights, open accounts reached. It is split into followers and non-followers.</p>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="What fell and what to do">
        <table>
          <thead>
            <tr>
              <th scope="col">What fell</th>
              <th scope="col">Likely reason</th>
              <th scope="col">What to do</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Non-followers</th>
              <td>Instagram recommends you less</td>
              <td>Go through the list in step 4</td>
            </tr>
            <tr>
              <th scope="row">Followers</th>
              <td>They scroll past, or you changed your subject</td>
              <td>Go back to the subject of your best three posts</td>
            </tr>
            <tr>
              <th scope="row">Both</th>
              <td>You post less, or the last posts were weaker</td>
              <td>Post 3 to 5 times a week for a month, then compare again</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The 3 to 5 comes from{' '}
        <a href="https://buffer.com/resources/how-often-to-post-on-instagram/">Buffer&apos;s study of two million posts</a>
        . Going from one or two posts a week to that many came with about 12% more reach per post.
      </p>

      <h2>4. What stops Instagram from recommending you</h2>
      <ul>
        <li>
          <strong>Reposting other people&apos;s work.</strong> In 2026 Instagram{' '}
          <a href="https://creators.instagram.com/blog/rewarding-original-creators-on-instagram">
            extended its rule from Reels to photos and carousels
          </a>
          . Accounts that mostly post things they did not make are not recommended.
        </li>
        <li>
          <strong>Small edits to someone else&apos;s post.</strong> A border, a speed change or a credit line{' '}
          <a href="https://creators.instagram.com/original-content-guidelines">does not make it original</a>. Your own
          voice, story or explanation can.
        </li>
        <li>
          <strong>Watermarks</strong> from another app.
        </li>
        <li>
          <strong>Reels longer than three minutes.</strong> They are not recommended to new people.
        </li>
        <li>
          <strong>A profile photo or bio that breaks the guidelines.</strong> That can affect every post you make.
        </li>
      </ul>

      <h2>How long does it take to recover?</h2>
      <p>
        For reposting, Instagram looks at your recent posts over a rolling 30 days. Once a large enough share of them is
        your own work, you can be recommended again. It does not give an exact share. For everything else there is no
        official number, so be careful with anyone who promises one.
      </p>

      <h2>Reach down today, for everyone?</h2>
      <p>
        Sometimes the numbers are late or Instagram has a fault. If other people report the same thing on the same day,
        wait two days before you change anything. Do not delete posts because of one bad day.
      </p>

      <h2>What will not fix it</h2>
      <ul>
        <li>Buying likes, views or followers. None of them watch, and watch time is one of the main signals.</li>
        <li>Adding more hashtags. The limit is five.</li>
        <li>
          Exchanged likes. We run an exchange, and it does not repair reach.{' '}
          <Link href={guidePath('like-for-like-instagram')}>Here is what it can and cannot do</Link>.
        </li>
      </ul>
      <p>
        If your reach is fine and only the likes fell, that is a different problem. See{' '}
        <Link href={guidePath('how-to-get-more-likes-on-instagram')}>how to get more likes</Link>.
      </p>
    </GuideArticle>
  )
}
