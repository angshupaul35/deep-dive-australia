import { defaults, localDay, quote } from './data.js'
const json = (v, status = 200) =>
  Response.json(v, { status, headers: { 'Cache-Control': 'no-store' } })
const fail = (error, status = 400) => json({ error }, status)
const email = (s) =>
  typeof s === 'string' &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) &&
  s.length < 200
const integer = (v, a, b) => Number.isInteger(v) && v >= a && v <= b
async function send(env, to, subject, text) {
  if (!env.RESEND_KEY || !env.FROM || !to) return false
  return fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + env.RESEND_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: env.FROM, to, subject, text }),
  })
    .then((r) => r.ok)
    .catch(() => false)
}
export async function api(req, env) {
  const url = new URL(req.url),
    path = url.pathname.slice(5),
    db = env.DB,
    post = req.method === 'POST',
    q = url.searchParams
  const stmt = (sql, ...p) => db.prepare(sql).bind(...p)
  const one = (sql, ...p) => stmt(sql, ...p).first()
  const now = Date.now(),
    id = crypto.randomUUID(),
    test = env.STRIPE_SECRET?.startsWith('sk_test_') && !!env.STRIPE_WEBHOOK
  if (
    post &&
    path !== 'stripe-hook' &&
    (!req.headers.get('content-type')?.includes('application/json') ||
      (req.headers.has('origin') && req.headers.get('origin') !== url.origin))
  )
    return fail('Invalid request', 403)
  if (path === 'stripe-hook' && post && test) {
    const raw = await req.text(),
      sig = req.headers.get('stripe-signature') || '',
      ts = sig.match(/t=(\d+)/)?.[1],
      mac = sig.match(/v1=([a-f0-9]{64})/)?.[1],
      enc = new TextEncoder()
    if (!mac || !ts || Math.abs(now / 1000 - Number(ts)) > 300)
      return fail('Invalid signature')
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(env.STRIPE_WEBHOOK),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    )
    if (
      !(await crypto.subtle.verify(
        'HMAC',
        key,
        Uint8Array.from(mac.match(/../g), (s) => parseInt(s, 16)),
        enc.encode(ts + '.' + raw),
      ))
    )
      return fail('Invalid signature')
    const event = JSON.parse(raw),
      s = event.data.object,
      ref = s.client_reference_id
    if (!ref || s.livemode) return json({ received: true })
    const row = await one(
      'select * from records where id=? and status=?',
      ref,
      'pending',
    )
    if (row) {
      let b = JSON.parse(row.data)
      if (
        event.type === 'checkout.session.completed' &&
        s.payment_status === 'paid' &&
        s.currency === 'aud' &&
        s.amount_total === b.total * 100
      ) {
        const done = await stmt(
          "update records set status='test paid' where id=? and status='pending'",
          ref,
        ).run()
        if (done.meta.changes)
          await send(
            env,
            b.email,
            'Test booking ' + ref,
            'Test payment received for ' +
              b.date +
              '. No live reservation has been made.',
          )
      } else if (event.type === 'checkout.session.expired')
        await release(ref, b, 'pending')
    }
    return json({ received: true })
  }
  async function release(ref, b, status) {
    await db.batch([
      stmt(
        'update sailings set used=max(0,used-?) where id=? and exists(select 1 from records where id=? and status=?)',
        b.guests,
        b.slot,
        ref,
        status,
      ),
      stmt(
        "update records set status='cancelled' where id=? and status=?",
        ref,
        status,
      ),
    ])
  }
  const b = post ? await req.json() : {}
  const config = {
    ...defaults,
    ...JSON.parse(
      (await one("select data from records where id='config'"))?.data || '{}',
    ),
  }
  const record = (kind, status, data, ref = id) =>
    stmt(
      'insert into records values (?,?,?,?,?)',
      ref,
      kind,
      JSON.stringify(data),
      status,
      now,
    )
  if (path === 'config')
    return json({ ...config, stripe: !!test, ai: !!env.OPENAI_API_KEY })
  if (path === 'admin') {
    const owner =
      env.OWNER_ID &&
      req.headers.get('oai-authenticated-user-id') === env.OWNER_ID
    if (
      !owner &&
      !(
        env.ADMIN_KEY &&
        env.ADMIN_KEY.length >= 16 &&
        req.headers.get('Authorization') === 'Bearer ' + env.ADMIN_KEY
      )
    )
      return fail('Administrator access required.', 403)
    if (post && b.cancel) {
      let r = await one(
        "select * from records where id=? and kind='booking' and status='demo'",
        b.cancel,
      )
      if (!r) return fail('Only demo bookings can be cancelled here.')
      await release(r.id, JSON.parse(r.data), r.status)
    } else if (post && b.handled)
      await stmt(
        "update records set status='handled' where id=? and kind='message'",
        b.handled,
      ).run()
    else if (post) {
      if (
        !integer(b.capacity, 1, 100) ||
        !Array.isArray(b.closed) ||
        Object.values(b.prices).some((v) => !integer(v, 1, 50000)) ||
        !/^\d{0,15}$/.test(b.phone) ||
        (b.social && !/^https:\/\//.test(b.social))
      )
        return fail('Check capacity, phone, prices and links.')
      for (let k of [
        'dives',
        'sites',
        'packages',
        'courses',
        'crew',
        'faq',
        'gallery',
        'journal',
        'reviews',
      ])
        if (
          !Array.isArray(b[k]) ||
          b[k].length !== defaults[k].length ||
          b[k].some(
            (r, i) =>
              !Array.isArray(r) ||
              r.length !== defaults[k][i].length ||
              r.some((v, j) => typeof v !== typeof defaults[k][i][j]),
          )
        )
          return fail('Preserve the structure of ' + k)
      delete b.stripe
      delete b.ai
      await stmt(
        "insert or replace into records values ('config','config',?,'active',?)",
        JSON.stringify(b),
        now,
      ).run()
    }
    return json({
      records: (
        await stmt(
          "select * from records where kind!='config' order by created desc limit 300",
        ).all()
      ).results,
    })
  }
  if (path === 'conditions') {
    let s = config.sites[Number(q.get('site'))]
    if (!s) return fail('Choose a location.')
    const args = '?latitude=' + s[2] + '&longitude=' + s[3] + '&current='
    let [a, w] = await Promise.all(
      [
        'https://api.open-meteo.com/v1/forecast' +
          args +
          'temperature_2m,wind_speed_10m',
        'https://marine-api.open-meteo.com/v1/marine' +
          args +
          'sea_surface_temperature',
      ].map(
        async (u) =>
          (await (await fetch(u, { signal: AbortSignal.timeout(5500) })).json())
            .current,
      ),
    )
    if (a?.temperature_2m == null || w?.sea_surface_temperature == null)
      return fail('Conditions unavailable.')
    return json({
      air: a.temperature_2m,
      sea: w.sea_surface_temperature,
      wind: a.wind_speed_10m,
      time: a.time,
    })
  }
  if (path === 'status') {
    let r = await one(
      "select status from records where id=? and kind='booking'",
      q.get('id'),
    )
    return r ? json(r) : fail('Reference not found.')
  }
  if (path === 'calendar') {
    let prefix = q.get('site') + '-' + q.get('dive') + '-'
    let rows = (
      await stmt(
        'select id,used from sailings where substr(id,1,?)=?',
        prefix.length,
        prefix,
      ).all()
    ).results
    return json(
      Array.from({ length: 84 }, (_, i) => {
        let day = localDay(i + 1)
        return {
          day,
          left: config.closed.includes(day)
            ? 0
            : Math.max(
                0,
                config.capacity -
                  (rows.find((r) => r.id === prefix + day)?.used || 0),
              ),
        }
      }),
    )
  }
  if (!post || b.website) return fail('Invalid request')
  if (path === 'ask' && env.OPENAI_API_KEY) {
    let r = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env.OPENAI_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: env.AI_MODEL || 'gpt-4.1-mini',
        store: false,
        max_output_tokens: 240,
        instructions:
          'You are Nereus, a demo dive concierge. Answer briefly only about these sample trips and FAQ. No medical or dive safety advice. Refer personal questions to professionals. Do not claim availability or real reservations. ' +
          JSON.stringify([config.dives, config.prices, config.faq]),
        input: String(b.text).slice(0, 500),
      }),
    })
    let data = await r.json(),
      reply = data.output?.find((x) => x.type === 'message')?.content?.[0]?.text
    return reply ? json({ reply }) : fail('Offline')
  }
  if (!email(b.email)) return fail('Enter a valid email address.')
  if (path === 'newsletter') {
    await stmt(
      "insert or ignore into records values (?,'newsletter',?,'subscribed',?)",
      'sub-' + b.email.toLowerCase(),
      JSON.stringify({ email: b.email }),
      now,
    ).run()
    return json({ saved: true })
  }
  if (path === 'unsubscribe') {
    await stmt(
      'delete from records where id=?',
      'sub-' + b.email.toLowerCase(),
    ).run()
    return json({ saved: true })
  }
  if (path === 'message' && b.name?.trim() && b.message?.trim()) {
    await record('message', 'new', b).run()
    await send(env, env.INBOX, 'Dive enquiry', JSON.stringify(b))
    return json({ saved: true })
  }
  if (path === 'booking') {
    const { dive, site, date, guests, add, token } = b
    if (
      !integer(dive, 0, 7) ||
      !integer(site, 0, 8) ||
      !config.dives[dive][6].includes(site) ||
      !integer(guests, 1, 8) ||
      !Array.isArray(add) ||
      add.some((v) => !integer(v, 0, 2)) ||
      !b.name?.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      date < localDay(1) ||
      date > localDay(84) ||
      !Array.from({ length: 84 }, (_, i) => localDay(i + 1)).includes(date) ||
      config.closed.includes(date) ||
      !/^[-a-f\d]{36}$/.test(token)
    )
      return fail('Check your date, party and activity.')
    const slot = site + '-' + dive + '-' + date,
      total = quote(b, config.prices, config.dives).total
    if (total !== b.total) return fail('Price changed. Refresh the planner.')
    const state = test ? 'pending' : 'demo'
    let old = await one('select status from records where id=?', token)
    if (old)
      return old.status === 'demo'
        ? json({ id: token, status: 'demo' })
        : fail('This request was already processed. Check your booking status.')
    const result = await db.batch([
      stmt(
        'insert or ignore into sailings values (?,?,0)',
        slot,
        config.capacity,
      ),
      stmt(
        'update sailings set used=used+?,capacity=? where id=? and used+?<=?',
        guests,
        config.capacity,
        slot,
        guests,
        config.capacity,
      ),
      stmt(
        "insert into records select ?,'booking',?,?,? where changes()=1",
        token,
        JSON.stringify({ ...b, slot, total }),
        state,
        now,
      ),
    ])
    if (!result[2].meta.changes)
      return fail('That departure is full. Choose another date.')
    if (test) {
      let params = new URLSearchParams({
        mode: 'payment',
        client_reference_id: token,
        customer_email: b.email,
        success_url: url.origin + '/booking/confirmation?id=' + token,
        cancel_url: url.origin + '/booking/confirmation?id=' + token,
        'line_items[0][price_data][currency]': 'aud',
        'line_items[0][price_data][unit_amount]': String(total * 100),
        'line_items[0][price_data][product_data][name]':
          'Demo · ' + config.dives[dive][0],
        'line_items[0][quantity]': '1',
        expires_at: String(Math.floor(now / 1000) + 2100),
      })
      let r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + env.STRIPE_SECRET,
          'Idempotency-Key': token,
        },
        body: params,
      })
        .then((r) => r.json())
        .catch(() => null)
      if (!r?.url) {
        await release(token, { slot, guests }, 'pending')
        return fail('Test checkout unavailable. No charge made.')
      }
      return json({ id: token, url: r.url })
    }
    await send(
      env,
      b.email,
      'Deep Dive preview',
      'Demo reference ' + token + '. No live reservation or payment.',
    )
    return json({ id: token, status: state })
  }
  return fail('Check your details.')
}
