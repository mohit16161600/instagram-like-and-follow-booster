import Link from 'next/link'
import GuideArticle from '@/components/features/guides/GuideArticle'
import { guideMetadata, guidePath } from '@/lib/guides'

export const metadata = guideMetadata('how-to-get-more-likes-on-instagram')

export default function MoreLikesGuide() {
  return (
    <GuideArticle slug="how-to-get-more-likes-on-instagram">
      <p>
        <strong>Find out which of your posts people already like, then make more like them.</strong> That is the short
        answer. The eight steps below are in the order we would do them, and all of them are free.
      </p>

      <h2>1. Work out your real like rate</h2>
      <p>
        Open a post, tap <strong>View insights</strong> and note two numbers: likes and accounts reached. Divide the
        first by the second. Here is why it matters, with made-up numbers:
      </p>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Like rate example">
        <table>
          <thead>
            <tr>
              <td />
              <th scope="col">Accounts reached</th>
              <th scope="col">Likes</th>
              <th scope="col">Like rate</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Post A</th>
              <td>900</td>
              <td>45</td>
              <td>5%</td>
            </tr>
            <tr>
              <th scope="row">Post B</th>
              <td>4,000</td>
              <td>80</td>
              <td>2%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Post B has more likes, but post A is the better post. Fewer people saw it and more of them liked it. Do this for
        your last ten posts and make your next three like the top two. You need a{' '}
        <Link href={guidePath('instagram-professional-account')}>professional account</Link> to see insights. It is free.
      </p>

      <h2>2. Make the first second explain itself</h2>
      <p>
        Someone scrolling decides before they read your caption. Show the result first: the finished cake, the after
        photo, the view from the top. Put any text on the first slide in large letters and keep it to one idea.
      </p>

      <h2>3. Pick the format for the job</h2>
      <p>
        Buffer looked at more than four million posts and found that{' '}
        <a href="https://buffer.com/resources/instagram-algorithms/">Reels got 36% more reach than carousels</a>, while
        carousels got 12% more engagement than Reels. So use Reels to be found by new people, and carousels to get likes
        and saves from the people you have.
      </p>

      <h2>4. Post just before your followers are online</h2>
      <p>
        In a{' '}
        <a href="https://buffer.com/resources/when-is-the-best-time-to-post-on-instagram/">
          Buffer study of 9.6 million posts
        </a>
        , the best times were Thursday at 9 am, and Wednesday at 12 pm and 6 pm, in local time. Evenings from 6 to 11 did
        well on most weekdays. Friday and Saturday were weakest.
      </p>
      <p>
        Those are averages. Your own followers may differ, so check <strong>most active times</strong> in your insights.
        Adam Mosseri, who runs Instagram, suggests posting 30 to 60 minutes before your audience comes online.
      </p>

      <h2>5. Answer comments</h2>
      <p>
        Posts where the account replied to comments had 21% more engagement in Buffer&apos;s 2026 report. That does not
        prove the replies caused it, but replying costs you nothing and gives people a reason to come back.
      </p>

      <h2>6. Use a few exact hashtags</h2>
      <p>
        Since December 2025 Instagram has{' '}
        <a href="https://betanews.com/2025/12/19/instagram-puts-a-limit-on-hashtag-usage/">
          limited posts and Reels to five hashtags
        </a>
        . Old lists of thirty tags are useless now. Describe what is in the picture: <em>#jaipurstreetfood</em> tells
        Instagram more than <em>#food</em> or <em>#viral</em>.
      </p>

      <h2>7. Give people something to send</h2>
      <p>
        Mosseri has said that likes count slightly more for reaching your followers, and sends slightly more for reaching
        people who do not follow you. Posts that get sent are useful or painfully true: a checklist, a price list, a
        joke only people in your field get.
      </p>

      <h2>8. Borrow an audience</h2>
      <p>
        Use <strong>Invite collaborator</strong> when you post with someone else. The post appears on both profiles and
        the likes are shared. Pick someone whose followers would care about your subject, even if they are few. Then share
        the post to your Story, where your closest followers will see it.
      </p>

      <h2>Why did my likes suddenly drop?</h2>
      <p>Compare a recent post with an older one that did well:</p>
      <ul>
        <li>
          <strong>Reach fell, like rate is the same.</strong> Fewer people are being shown your posts. Look at{' '}
          <strong>Account status</strong> in your settings for removed posts or limits, and at whether you mostly repost
          other people&apos;s content. Instagram has reduced reach for accounts that do.
        </li>
        <li>
          <strong>Reach is the same, like rate fell.</strong> People see the posts and care less. Change the subject or
          the first slide, not the posting time.
        </li>
        <li>
          <strong>Both fell.</strong> Go back to the last post that worked and make that one again with a new example.
        </li>
      </ul>

      <h2>What to skip</h2>
      <ul>
        <li>Buying likes. They come from accounts that will never watch, buy or share anything.</li>
        <li>Any app that asks for your Instagram password.</li>
        <li>
          Expecting an exchange to do this work for you. We run one, and we wrote down{' '}
          <Link href={guidePath('like-for-like-instagram')}>what like for like can and cannot do</Link>.
        </li>
      </ul>
    </GuideArticle>
  )
}
