import Link from 'next/link'
import GuideArticle from '@/components/features/guides/GuideArticle'
import { ROUTES } from '@/lib/constants/routes'
import { guideMetadata, guidePath } from '@/lib/guides'

export const metadata = guideMetadata('like-for-like-instagram')

export default function LikeForLikeGuide() {
  return (
    <GuideArticle slug="like-for-like-instagram">
      <p>
        <strong>Like for like means you like someone&apos;s post and they like yours.</strong> Between friends it happens
        every day. When it is organised through groups, apps or exchanges, ours included, it goes against
        Instagram&apos;s rules. This page explains what that means for your account, so you can decide for yourself.
      </p>

      <h2>What Instagram says</h2>
      <p>
        In November 2018 Instagram said it would start{' '}
        <a href="https://about.instagram.com/blog/announcements/reducing-inauthentic-activity-on-instagram">
          removing likes, follows and comments
        </a>{' '}
        from accounts that use third-party apps to boost their popularity. The same post says apps that create inauthentic
        likes break its Community Guidelines and Terms of Use.
      </p>
      <p>
        Today Instagram follows Meta&apos;s Community Standards. Their{' '}
        <a href="https://transparency.meta.com/policies/community-standards/spam/">spam rules</a> do not allow selling,
        buying or exchanging likes, shares and follows. It makes no difference that a real person taps the heart. If a site
        tells you it is “100% safe” or “approved by Instagram”, do not believe it.
      </p>

      <h2>What can happen to your account</h2>
      <ul>
        <li>Instagram can take the exchanged likes away again.</li>
        <li>It can show you a warning in the app and ask you to change your password.</li>
        <li>It can limit or disable accounts that keep breaking its rules.</li>
      </ul>
      <p>
        Nobody outside Instagram knows where the line is. Treat numbers such as “60 likes an hour is safe” as guesses.
      </p>

      <h2>Does like for like work?</h2>
      <p>It makes the number under a post bigger. That is the only thing you can count on.</p>
      <p>
        Instagram&apos;s head, Adam Mosseri, has named{' '}
        <a href="https://buffer.com/resources/instagram-algorithms/">
          watch time, likes per reach and sends per reach
        </a>{' '}
        as the signals that matter most. An exchanged like touches one of the three. The person came for the exchange, not
        for your subject, so they will probably not watch to the end, send your Reel to a friend or come back next week.
      </p>
      <ul>
        <li>
          <strong>It can help</strong> when your account is new and zero likes make a good post look abandoned.
        </li>
        <li>
          <strong>It will not help</strong> you find customers, win brand deals or rescue posts that people scroll past.
          For that, read <Link href={guidePath('how-to-get-more-likes-on-instagram')}>how to get more likes</Link>.
        </li>
      </ul>

      <h2>Groups, exchanges and bots compared</h2>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
        <table>
          <thead>
            <tr>
              <td />
              <th scope="col">Engagement group</th>
              <th scope="col">Points exchange</th>
              <th scope="col">Bot or bought likes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Who likes</th>
              <td>People in a Telegram, WhatsApp or Instagram group</td>
              <td>Other members</td>
              <td>Often fake or automated accounts</td>
            </tr>
            <tr>
              <th scope="row">What you give</th>
              <td>Likes for everyone who posts in the group</td>
              <td>One like at a time, when you want</td>
              <td>Money, and sometimes your password</td>
            </tr>
            <tr>
              <th scope="row">Was it really done?</th>
              <td>You have to check each name</td>
              <td>Depends on the site. Ask how it checks</td>
              <td>The count goes up, and may drop again later</td>
            </tr>
            <tr>
              <th scope="row">Against the rules?</th>
              <td>Yes</td>
              <td>Yes</td>
              <td>Yes</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>How InstaExchange checks a like</h2>
      <p>
        Instagram does not tell apps who liked a post. A site that only waits a few seconds and then pays you cannot know
        whether you liked anything. We do it this way:
      </p>
      <ol>
        <li>You get one post and a one-time code.</li>
        <li>You like the post on Instagram and comment the code under it.</li>
        <li>We look for that code from your account. If it is there, you get the point. If not, you get nothing.</li>
      </ol>
      <p>
        This is not perfect. The code proves you were on the post with your own account, not that you tapped the heart. No
        app can see that. The owner of the post can delete the comment once the check is done.
      </p>

      <h2>Before you use any exchange</h2>
      <ul>
        <li>
          <strong>Never type your Instagram password into another site or app.</strong> Log in only on pages that belong to
          Instagram or Facebook.
        </li>
        <li>
          <strong>Do not let an app like or follow for you.</strong> If it acts from your account on its own, it is a bot.
        </li>
        <li>
          <strong>Do not use an account you cannot afford to lose,</strong> such as the one your business depends on.
        </li>
        <li>
          <strong>Remove access when you stop.</strong> Here that is the Disconnect button on your{' '}
          <Link href={ROUTES.PROFILE}>profile page</Link>.
        </li>
      </ul>
    </GuideArticle>
  )
}
