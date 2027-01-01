import Link from 'next/link'
import { ArrowLeftRight, ArrowRight, Check, Heart, Instagram, Plus, UserPlus } from 'lucide-react'
import { GuideList } from '@/components/features/guides/GuideArticle'
import HeroArt from '@/components/features/home/HeroArt'
import AuthSwitch from '@/components/layout/AuthSwitch'
import ExchangeLoop from '@/components/layout/ExchangeLoop'
import JsonLd from '@/components/layout/JsonLd'
import { APP_NAME, POINTS, SITE_URL } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import { guidePath, GUIDES } from '@/lib/guides'

const { STARTING_BALANCE, REWARD_FOLLOW, REWARD_LIKE, TASK_CREATE_COST } = POINTS
const LIKES_PER_TASK = TASK_CREATE_COST / REWARD_LIKE
const FOLLOWS_PER_TASK = TASK_CREATE_COST / REWARD_FOLLOW

const TICKER = [
  `Sign up +${STARTING_BALANCE}`,
  `Like a post +${REWARD_LIKE}`,
  `Follow a creator +${REWARD_FOLLOW}`,
  `Create your own task −${TASK_CREATE_COST}`,
]

const QUESTIONS: { question: string; answer: string; more?: { href: string; label: string } }[] = [
  {
    question: 'How is a like or follow checked?',
    answer:
      'We read the like or follower count before you start and again when you press Verify. If it went up, you get the points. Instagram does not tell apps who did it, so one member at a time gets each task.',
  },
  {
    question: 'What if a check fails?',
    answer:
      'If the count did not go up, the task pays nothing and you get the next one. If Instagram itself has a problem, you keep the task and can try again or skip.',
  },
  {
    question: 'Do I need a Business or Creator account?',
    answer:
      'Only to get likes or followers, because Instagram does not show apps the counts of personal accounts. Switching is free. To earn points, any account works.',
    more: { href: guidePath('instagram-professional-account'), label: 'How to switch' },
  },
  {
    question: 'Do you need my Instagram password?',
    answer: 'No. You only type your username. Never give your password to a site like this one.',
    more: { href: ROUTES.PRIVACY, label: 'What we store' },
  },
  {
    question: 'Is like for like allowed on Instagram?',
    answer:
      'No. Instagram’s rules are against exchanging likes through apps or groups. It can take the likes away or limit an account, so do not use one you cannot afford to lose.',
    more: { href: guidePath('like-for-like-instagram'), label: 'What the rules say' },
  },
]

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': `${SITE_URL}/#organization`,
              name: APP_NAME,
              url: SITE_URL,
              logo: `${SITE_URL}/apple-icon.png`,
            },
            {
              '@type': 'WebSite',
              '@id': `${SITE_URL}/#website`,
              name: APP_NAME,
              alternateName: 'Insta Exchange',
              url: `${SITE_URL}/`,
              publisher: { '@id': `${SITE_URL}/#organization` },
            },
            {
              '@type': 'WebApplication',
              name: APP_NAME,
              url: `${SITE_URL}/`,
              description: 'A points-based Instagram like exchange. Do tasks to earn points and spend them on your own posts.',
              applicationCategory: 'SocialNetworkingApplication',
              operatingSystem: 'Any',
              offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR' },
              publisher: { '@id': `${SITE_URL}/#organization` },
            },
          ],
        }}
      />

      <section className="mx-auto grid max-w-7xl items-center gap-6 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:pt-4 lg:pb-20">
        <div className="animate-rise">
          <h1 className="display text-[2.6rem] sm:text-7xl xl:text-[5.25rem]">
            <span className="mb-5 block text-lg tracking-normal sm:text-2xl">Free Instagram like exchange</span>{' '}
            <span className="block">Give a like.</span> <span className="block text-gold">Get one back.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-muted sm:text-xl sm:leading-9">
            Like and follow other creators on {APP_NAME} to earn points. Spend the points and other creators do the same
            for you.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <AuthSwitch
              member={
                <Link href={ROUTES.DASHBOARD} className="btn btn-primary btn-lg max-sm:w-full">
                  Go to dashboard
                  <ArrowRight className="size-5" aria-hidden />
                </Link>
              }
              guest={
                <>
                  <Link href={ROUTES.REGISTER} className="btn btn-primary btn-lg max-sm:w-full">
                    Start with {STARTING_BALANCE} free points
                    <ArrowRight className="size-5" aria-hidden />
                  </Link>
                  <Link href={ROUTES.LOGIN} className="btn btn-secondary btn-lg max-sm:w-full">
                    Log in
                  </Link>
                </>
              }
            />
          </div>
        </div>
        <HeroArt />
      </section>

      <div className="sunset -mx-4 rotate-[-1.5deg] overflow-hidden py-5">
        <div className="flex w-max animate-ticker">
          {/* Four copies: the track slides by half its width, so the loop has no visible jump. */}
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} aria-hidden={copy > 0} className="display flex shrink-0 text-2xl whitespace-nowrap sm:text-3xl">
              {TICKER.map((item) => (
                <li key={item} className="flex items-center">
                  <span className="px-8">{item}</span>
                  <span className="size-3 rotate-45 bg-night" aria-hidden />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 pt-24 pb-12 sm:px-6 lg:px-8 lg:pt-32">
        <h2 className="display max-w-4xl text-4xl sm:text-6xl">
          Give {LIKES_PER_TASK} likes. That pays for up to {LIKES_PER_TASK} back.
        </h2>

        <ol className="mt-14 grid gap-5 lg:grid-cols-12">
          <li className="card flex flex-col justify-between gap-12 p-7 sm:p-9 lg:col-span-5">
            <div aria-hidden className="flex items-center gap-3">
              <span className="flex size-20 items-center justify-center rounded-3xl bg-raised sm:size-24">
                <Instagram className="size-10 sm:size-12" aria-hidden />
              </span>
              <span className="h-1.5 flex-1 rounded-full bg-gold" />
              <span className="flex size-11 items-center justify-center rounded-full bg-gold text-night">
                <Check className="size-6" strokeWidth={3.5} aria-hidden />
              </span>
              <span className="h-1.5 flex-1 rounded-full bg-gold" />
              <span className="sunset flex size-20 items-center justify-center rounded-3xl sm:size-24">
                <ArrowLeftRight className="size-10 sm:size-12" strokeWidth={2.75} aria-hidden />
              </span>
            </div>
            <div>
              <h3 className="display text-2xl sm:text-3xl">1. Add your username</h3>
              <p className="mt-4 text-lg leading-8 text-muted">
                No password and nothing to connect. To get likes or followers, use a Business or Creator account.
              </p>
            </div>
          </li>

          <li className="flex flex-col justify-between gap-12 rounded-2xl bg-gold p-7 text-night sm:p-9 lg:col-span-7">
            <div className="flex flex-wrap gap-x-8 gap-y-6 sm:gap-x-12">
              {[
                { icon: Heart, reward: REWARD_LIKE, label: 'per like' },
                { icon: UserPlus, reward: REWARD_FOLLOW, label: 'per follow' },
              ].map(({ icon: Icon, reward, label }) => (
                <div key={label}>
                  <p className="display text-7xl sm:text-9xl">+{reward}</p>
                  <p className="mt-3 flex items-center gap-2 text-lg font-bold">
                    <Icon className="size-5" strokeWidth={2.75} aria-hidden />
                    {label}
                  </p>
                </div>
              ))}
            </div>
            <div>
              <h3 className="display text-2xl sm:text-3xl">2. Earn points</h3>
              <p className="mt-4 max-w-lg text-lg leading-8 font-medium">
                You get one task at a time. Do it on Instagram, come back, and the points land after the check.
              </p>
            </div>
          </li>

          <li className="sunset relative overflow-hidden rounded-2xl p-7 sm:p-9 lg:col-span-12 lg:grid lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14 lg:p-12">
            <div>
              <h3 className="display text-3xl sm:text-5xl">3. Get it back</h3>
              <p className="mt-5 max-w-lg text-lg leading-8 font-medium">
                Spend {TASK_CREATE_COST} points and your post or profile goes to everyone else. One task brings up to{' '}
                {LIKES_PER_TASK} likes or {FOLLOWS_PER_TASK} follows.
              </p>
            </div>
            <div aria-hidden className="mt-10 grid grid-cols-10 gap-2 sm:gap-3 lg:mt-0">
              {Array.from({ length: LIKES_PER_TASK }, (_, i) => (
                <Heart key={i} className={`h-auto w-full ${i < 13 ? 'fill-night' : ''}`} strokeWidth={2} />
              ))}
            </div>
          </li>
        </ol>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.7fr_1fr] lg:px-8 lg:py-28">
        <h2 className="display text-4xl sm:text-5xl">Before you ask</h2>
        <div className="space-y-3">
          {QUESTIONS.map(({ question, answer, more }) => (
            <details key={question} className="card group p-6 open:bg-raised">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {question}
                <Plus className="size-6 shrink-0 text-gold transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="mt-4 max-w-prose leading-7 text-muted">
                {answer}{' '}
                {more && (
                  <Link href={more.href} className="link">
                    {more.label}
                  </Link>
                )}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <h2 className="display text-4xl sm:text-5xl">Get more likes on your own, too</h2>
        <GuideList guides={GUIDES.slice(0, 4)} />
        <Link href={ROUTES.GUIDES} className="btn btn-secondary btn-lg mt-8">
          All guides
          <ArrowRight className="size-5" aria-hidden />
        </Link>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="sunset relative mx-auto max-w-7xl overflow-hidden rounded-3xl px-6 py-16 sm:px-12 lg:py-24">
          <ExchangeLoop
            className="animate-orbit absolute top-1/2 -right-32 size-[34rem] -translate-y-1/2 text-night/15 max-sm:hidden"
            strokeWidth={14}
          />
          <h2 className="display relative max-w-3xl text-4xl sm:text-6xl lg:text-7xl">
            {STARTING_BALANCE} points are waiting for you.
          </h2>
          <Link href={ROUTES.REGISTER} className="btn btn-night btn-lg relative mt-10">
            Create free account
            <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  )
}
