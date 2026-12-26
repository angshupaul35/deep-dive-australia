import test from 'node:test'
import assert from 'node:assert/strict'
import { localDay, quote } from '../src/data.js'
import { page, routes } from '../src/page.js'
process.env.DB_PATH = ':memory:'
process.env.ADMIN_KEY = crypto.randomUUID()
for (let k of ['RESEND_KEY', 'STRIPE_SECRET', 'OPENAI_API_KEY'])
  delete process.env[k]
const { handle } = await import('../local.mjs')
const call = (path, body, key = '') =>
  handle(
    new Request('http://localhost/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    }),
  )
const booking = {
  email: 'demo@example.org',
  name: 'Sample guest',
  guests: 8,
  site: 0,
  dive: 0,
  total: 1960,
  add: [],
  date: localDay(1),
  token: crypto.randomUUID(),
}
test('All configured routes and 404', () => {
  for (let route of routes)
    assert.equal(page(new URL('https://example.com/' + route)).status, 200)
  assert.equal(page(new URL('https://example.com/oops')).status, 404)
})
test('Prices, included rental and optional extras', () => {
  assert.equal(quote({ ...booking, add: [0, 1] }).total, 2055)
  assert.equal(quote({ ...booking, dive: 1, add: [0, 1, 2] }).total, 3705)
})
test('Reject invalid dates, combinations, counts and totals', async () => {
  for (let patch of [
    { date: localDay(-1) },
    { site: 8 },
    { guests: -1 },
    { total: 1 },
  ])
    assert.equal((await call('booking', { ...booking, ...patch })).status, 400)
})
test('Reserve once, reject overflow, cancel, restore inventory', async () => {
  const avail = async () =>
    (await (await call('calendar?site=0&dive=0')).json())[0].left
  assert.equal(await avail(), 8)
  let first = await (await call('booking', booking)).json()
  assert.equal(first.id, booking.token)
  assert.equal(await avail(), 0)
  assert.equal((await (await call('booking', booking)).json()).id, first.id)
  assert.equal(
    (await call('booking', { ...booking, token: crypto.randomUUID() })).status,
    400,
  )
  assert.equal((await call('admin')).status, 403)
  assert.equal(
    (await call('admin', { cancel: booking.token }, process.env.ADMIN_KEY))
      .status,
    200,
  )
  assert.equal(await avail(), 8)
})
test('Inbox and newsletter', async () => {
  assert.ok(
    (
      await call('message', {
        email: booking.email,
        name: 'Sample',
        message: 'Test',
      })
    ).ok,
  )
  assert.ok((await call('newsletter', { email: booking.email })).ok)
  assert.ok((await call('unsubscribe', { email: booking.email })).ok)
})
