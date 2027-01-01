// Run: npm test
import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { readFollowerCount, readLikeCount } from './counts.ts'

process.env.INSTAGRAM_ACCESS_TOKEN = 'token'
process.env.INSTAGRAM_ACCOUNT_ID = '1'
console.error = () => {}

const realFetch = globalThis.fetch
let asked = []
function answer(...bodies) {
  asked = []
  globalThis.fetch = async (url) => {
    asked.push(new URL(url).searchParams.get('fields'))
    return Response.json(bodies[Math.min(asked.length, bodies.length) - 1])
  }
}
afterEach(() => {
  globalThis.fetch = realFetch
})

const post = (code, like_count) => ({ permalink: `https://www.instagram.com/reel/${code}/`, like_count })
const posts = (data, after) => ({ business_discovery: { media: { data, paging: { cursors: { after } } } } })

test('reads the follower count', async () => {
  answer({ business_discovery: { followers_count: 120 } })
  assert.deepEqual(await readFollowerCount('maya'), { ok: true, count: 120 })
  assert.deepEqual(asked, ['business_discovery.username(maya){followers_count}'])
})

test('a post with no likes is 0, not hidden', async () => {
  answer(posts([post('AbC', 0)]))
  assert.deepEqual(await readLikeCount('maya', 'AbC'), { ok: true, count: 0 })
})

test('finds a post on a later page', async () => {
  answer(posts([post('one', 1)], 'NEXT'), posts([post('two', 7)]))
  assert.deepEqual(await readLikeCount('maya', 'two'), { ok: true, count: 7 })
  assert.match(asked[1], /\.after\(NEXT\)/)
})

test('shortcodes are case sensitive and must match in full', async () => {
  answer(posts([post('abc', 5), post('AbCd', 6)]))
  assert.deepEqual(await readLikeCount('maya', 'AbC'), { ok: false, reason: 'post_not_found' })
})

test('stops after four pages', async () => {
  answer(posts([], 'MORE'))
  assert.deepEqual(await readLikeCount('maya', 'AbC'), { ok: false, reason: 'post_not_found' })
  assert.equal(asked.length, 4)
})

test('hidden likes, unknown accounts, rate limits and network errors stay apart', async () => {
  answer(posts([post('AbC')]))
  assert.deepEqual(await readLikeCount('maya', 'AbC'), { ok: false, reason: 'count_hidden' })

  answer({ error: { code: 110, message: 'Invalid user id' } })
  assert.deepEqual(await readFollowerCount('nobody'), { ok: false, reason: 'account_not_found' })

  answer({ error: { code: 4, message: 'Application request limit reached' } })
  assert.deepEqual(await readFollowerCount('maya'), { ok: false, reason: 'unavailable' })

  globalThis.fetch = async () => {
    throw new Error('offline')
  }
  assert.deepEqual(await readFollowerCount('maya'), { ok: false, reason: 'unavailable' })
})
