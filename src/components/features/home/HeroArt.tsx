import { ArrowLeftRight, Bookmark, Heart, MessageCircle, Send } from 'lucide-react'
import ExchangeLoop from '@/components/layout/ExchangeLoop'
import { POINTS } from '@/lib/constants/app'

/** Decorative scene: someone likes a post, and the point for it pops out. */
export default function HeroArt() {
  return (
    <div aria-hidden className="relative mx-auto flex h-[34rem] w-full max-w-[34rem] items-center justify-center sm:h-[40rem]">
      <div className="sunset absolute size-[21rem] rounded-full sm:size-[30rem]" />
      <ExchangeLoop className="animate-orbit absolute size-[25rem] text-gold sm:size-[35rem]" strokeWidth={2.5} />

      <div className="relative w-64 rotate-[-5deg] overflow-hidden rounded-[2.5rem] border-[10px] border-black bg-black shadow-2xl shadow-black/60 sm:w-72">
        <div className="flex items-center gap-3 px-4 pt-5 pb-3">
          <span className="sunset flex size-9 items-center justify-center rounded-full text-sm font-black">K</span>
          <span className="text-sm font-bold">kavya.clicks</span>
        </div>

        <div className="relative">
          <svg viewBox="0 0 280 300" className="block w-full">
            <defs>
              <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#062a3a" />
                <stop offset="1" stopColor="#1c8a8f" />
              </linearGradient>
            </defs>
            <path fill="url(#hero-sky)" d="M0 0h280v300H0z" />
            <circle cx="196" cy="92" r="38" fill="#ffe9b8" />
            <path fill="#137078" d="m0 206 62-78 44 50 40-64 66 92 34-34 34 40v88H0z" />
            <path fill="#0b4a57" d="m0 238 48-42 58 46 62-58 58 56 54-30v90H0z" />
            <path fill="#062a3a" d="M0 262c60-26 104 8 150-4s86-22 130-4v46H0z" />
          </svg>
          <Heart className="absolute inset-0 m-auto size-28 animate-heart fill-white text-white drop-shadow-xl" />
        </div>

        <div className="flex items-center gap-4 px-4 pt-4">
          <Heart className="size-6 fill-hot text-hot" />
          <MessageCircle className="size-6" />
          <Send className="size-6" />
          <Bookmark className="ml-auto size-6" />
        </div>
        <p className="px-4 pt-3 pb-6 text-sm">
          <span className="font-bold">you</span> <span className="font-mono text-gold">IX-7C41A9</span>
        </p>
      </div>

      <div className="absolute top-[3%] left-0 sm:top-[10%] flex animate-float items-center gap-3 rounded-2xl bg-ink py-3 pr-5 pl-3 text-night shadow-2xl shadow-black/50 sm:-left-2">
        <span className="coin size-11" />
        <span>
          <span className="display block text-xl">+{POINTS.REWARD_LIKE} point</span>
          <span className="text-sm font-medium">You liked a post</span>
        </span>
      </div>

      <div className="absolute right-0 bottom-[3%] sm:bottom-[11%] flex animate-float items-center gap-3 rounded-2xl bg-ink py-3 pr-5 pl-3 text-night shadow-2xl shadow-black/50 [animation-delay:-3s] sm:-right-4">
        <span className="flex size-11 items-center justify-center rounded-full bg-hot">
          <ArrowLeftRight className="size-5" strokeWidth={3} />
        </span>
        <span>
          <span className="display block text-xl">+1 like</span>
          <span className="text-sm font-medium">On your post</span>
        </span>
      </div>
    </div>
  )
}
