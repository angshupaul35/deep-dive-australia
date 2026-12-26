import React, { useState as S, useEffect as E, useRef as R } from 'react'
import {
  X,
  Send,
  Check,
  MessagesSquare,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react'
import { defaults, quote, extras, included, money } from './data'
export async function api(path: string, data?: any, key = '') {
  let r = await fetch('/api/' + path, {
    method: data ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { Authorization: 'Bearer ' + key } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  })
  let result = await r
    .json()
    .catch(() => ({ error: 'Connection unavailable.' }))
  if (!r.ok || result.error) throw Error(result.error || 'Please try again.')
  return result
}
export function Modal({ children, close, label = 'Details' }) {
  let d = R<HTMLDialogElement>(null)
  E(() => {
    let el = d.current
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      aria-label={label}
      ref={d}
      onCancel={close}
      onClick={(e) => {
        if (e.target === d.current) close()
      }}
    >
      <div className="sheet">
        <button aria-label="Close" className="round close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function Select({ label, value, set, items }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(+e.target.value)}>
        {items.map(([i, t]) => (
          <option value={i} key={i}>
            {t}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Booking({ config, start, close }) {
  let { dives, sites } = config
  let [step, go] = S(start.confirm ? 8 : 0),
    [b, B] = S<any>({
      site: start.site ?? dives[start.dive ?? 0][6][0],
      dive: start.dive ?? 0,
      guests: start.guests || 1,
      add: start.add || [],
      date: '',
      name: '',
      email: '',
      token: crypto.randomUUID(),
    }),
    [dates, setDates] = S([]),
    [week, W] = S(0),
    [err, error] = S(''),
    [busy, wait] = S(false),
    [status, show] = S(''),
    [ref, refSet] = S(start.confirm || '')
  let update = (patch) => B((v) => ({ ...v, ...patch })),
    sum = quote(b, config.prices, config.dives),
    d = dives[b.dive]
  function refresh() {
    if (ref)
      api('status?id=' + encodeURIComponent(ref))
        .then((r) => show(r.status))
        .catch((e) => error(e.message))
  }
  E(refresh, [ref])
  E(() => {
    let ok = true
    setDates([])
    error('')
    api('calendar?site=' + b.site + '&dive=' + b.dive)
      .then((r) => {
        if (ok) setDates(r)
      })
      .catch(() => {
        if (ok) error('Availability unavailable. Try again shortly.')
      })
    return () => {
      ok = false
    }
  }, [b.site, b.dive])
  let names = [
    'Destination',
    'Experience',
    'Choose a date',
    'Who’s joining?',
    'Extras',
    'Your details',
    'Review your trip',
    'Test checkout',
    'Booking status',
  ]
  async function submit(e) {
    e.preventDefault()
    error('')
    if (step < 7) {
      go(step + 1)
      return
    }
    wait(true)
    try {
      let r = await api('booking', { ...b, total: sum.total })
      if (r.url) {
        location.assign(r.url)
        return
      }
      refSet(r.id)
      show(r.status)
      go(8)
      sessionStorage.setItem('lastBooking', r.id)
      history.replaceState(null, '', '/booking/confirmation?id=' + r.id)
    } catch (e) {
      error(e.message)
    } finally {
      wait(false)
    }
  }
  let max = dates.find((x) => x.day === b.date)?.left ?? 8
  return (
    <Modal close={close} label="Plan a dive">
      <div className="kicker">Demo booking · {step + 1} / 9</div>
      <h2>{names[step]}</h2>
      <progress value={step + 1} max="9" />
      {step === 8 ? (
        <>
          <p>
            {status === 'pending'
              ? 'Awaiting test payment verification.'
              : status === 'demo'
                ? 'Your demo reservation is saved.'
                : status}
          </p>
          <p>No real trip or payment has been made.</p>
          <p className="reference">{ref}</p>
          <div className="row">
            <button className="btn ghost" onClick={refresh}>
              Refresh status
            </button>
            <button className="btn" onClick={close}>
              Done
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={submit} key={step}>
          {step === 0 && (
            <Select
              label="Dive location"
              value={b.site}
              set={(site) =>
                update({
                  site,
                  dive: dives.findIndex((d) => d[6].includes(site)),
                  date: '',
                  add: [],
                })
              }
              items={sites.map((s, i) => [i, s[0]])}
            />
          )}
          {step === 1 && (
            <>
              <Select
                label={sites[b.site][0]}
                value={b.dive}
                set={(dive) => update({ dive, date: '', add: [] })}
                items={dives
                  .map((d, i) => [i, d[0]])
                  .filter(([i]) => dives[i][6].includes(b.site))}
              />
              <p>
                {d[1]} · {d[2]}
              </p>
              <p>{d[5]}</p>
            </>
          )}
          {step === 2 && (
            <>
              <div className="spread">
                <button
                  type="button"
                  className="round"
                  disabled={!week}
                  aria-label="Earlier dates"
                  onClick={() => W(week - 1)}
                >
                  <ChevronLeft />
                </button>
                Sample departures · AEST
                <button
                  type="button"
                  className="round"
                  aria-label="Later dates"
                  disabled={week === 5}
                  onClick={() => W(week + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
              <div className="calendar">
                {!dates.length && !err
                  ? 'Checking…'
                  : dates.slice(14 * week, 14 * week + 14).map((x) => (
                      <button
                        type="button"
                        className={
                          'choice ' + (b.date === x.day ? 'selected' : '')
                        }
                        key={x.day}
                        disabled={x.left < b.guests}
                        onClick={() => update({ date: x.day })}
                      >
                        {new Date(x.day + 'T12:00:00').toLocaleDateString(
                          'en-AU',
                          { day: 'numeric', month: 'short' },
                        )}
                        <small>{x.left} left</small>
                      </button>
                    ))}
              </div>
            </>
          )}
          {step === 3 && (
            <Select
              label="Guests"
              value={b.guests}
              items={Array.from({ length: Math.min(8, max) }, (_, i) => [
                i + 1,
                i + 1,
              ])}
              set={(guests) => update({ guests })}
            />
          )}
          {step === 4 &&
            extras.map(([name, v], i) => (
              <label className="check" key={i}>
                <input
                  type="checkbox"
                  checked={included(b.dive, i) || b.add.includes(i)}
                  disabled={included(b.dive, i)}
                  onChange={(e) =>
                    update({
                      add: e.target.checked
                        ? [...b.add, i]
                        : b.add.filter((j) => j !== i),
                    })
                  }
                />
                {name} ·{' '}
                {included(b.dive, i)
                  ? 'Included'
                  : money(+v) + (i === 0 ? ' per guest' : '')}
              </label>
            ))}
          {step === 5 && (
            <>
              <p>Use sample details for this private preview.</p>
              <label>
                Full name
                <input
                  required
                  maxLength={100}
                  value={b.name}
                  onChange={(e) => update({ name: e.target.value })}
                />
              </label>
              <label>
                Email
                <input
                  required
                  type="email"
                  value={b.email}
                  onChange={(e) => update({ email: e.target.value })}
                />
              </label>
            </>
          )}
          {step >= 6 && (
            <>
              <p>
                {sites[b.site][0]} · {b.date} · {b.guests} guest(s)
              </p>
              <p>
                {b.name} · {b.email}
              </p>
              {sum.items.map(([name, v]) => (
                <div className="spread" key={String(name)}>
                  {name}
                  <span>{money(v)}</span>
                </div>
              ))}
              {step === 7 && (
                <p>
                  {config.stripe
                    ? 'Continue to Stripe with test details only.'
                    : 'Save a demo reservation without entering payment details.'}{' '}
                  This will use sample availability only.
                </p>
              )}
            </>
          )}
          <div className="spread total">
            Estimated total <b>{money(sum.total)}</b>
          </div>
          <div className="row">
            {step > 0 && (
              <button
                type="button"
                className="btn ghost"
                disabled={busy}
                onClick={() => {
                  go(step - 1)
                  error('')
                }}
              >
                Back
              </button>
            )}
            <button className="btn" disabled={busy || (step === 2 && !b.date)}>
              {busy
                ? 'Saving…'
                : step === 7
                  ? config.stripe
                    ? 'Test payment'
                    : 'Save demo booking'
                  : 'Continue'}
            </button>
          </div>
        </form>
      )}
      <p role="status">{err}</p>
    </Modal>
  )
}
export function Contact({ config, sub = false }) {
  const [status, msg] = S(''),
    [remove, change] = S(false)
  return (
    <form
      className={sub ? 'newsletter' : 'glass'}
      onSubmit={async (e) => {
        e.preventDefault()
        let f = e.currentTarget
        msg('Saving…')
        try {
          await api(
            sub ? (remove ? 'unsubscribe' : 'newsletter') : 'message',
            Object.fromEntries(new FormData(f)),
          )
          msg(
            sub
              ? remove
                ? 'Subscription removed.'
                : 'Saved to the demo mailing list.'
              : 'Your enquiry is saved in the demo inbox.',
          )
          f.reset()
        } catch (e) {
          msg(e.message)
        }
      }}
    >
      <input name="website" hidden tabIndex={-1} autoComplete="off" />
      {!sub && (
        <div className="two">
          <label>
            Name
            <input name="name" required maxLength={100} />
          </label>
          <label>
            Phone (optional)
            <input name="phone" type="tel" maxLength={25} />
          </label>
        </div>
      )}
      <label>
        Email address
        <input
          name="email"
          type="email"
          placeholder="you@example.com"
          required
        />
      </label>
      {!sub && (
        <>
          <div className="two">
            <label>
              Destination
              <select name="site">
                {config.sites.map((s) => (
                  <option key={s[0]}>{s[0]}</option>
                ))}
              </select>
            </label>
            <label>
              Topic
              <select name="topic">
                <option>Trip planning</option>
                <option>Group bookings</option>
                <option>Training</option>
                <option>Other</option>
              </select>
            </label>
          </div>
          <label>
            Message
            <textarea name="message" required rows={3} maxLength={1500} />
          </label>
        </>
      )}
      <button className="btn">
        {sub ? (remove ? 'Unsubscribe' : 'Subscribe') : 'Send enquiry'}
        <Send />
      </button>
      {sub && (
        <button
          type="button"
          className="txt"
          onClick={() => {
            change(!remove)
            msg('')
          }}
        >
          {remove ? 'Subscribe instead' : 'Unsubscribe'}
        </button>
      )}
      <small>
        Private preview · Use sample data only.{' '}
        <a className="txt" href="/privacy">
          Privacy
        </a>
      </small>
      <span role="status">{status}</span>
    </form>
  )
}
export function Chat({ config, close, book }) {
  let [messages, M] = S([
      [
        'Nereus',
        config.ai
          ? 'How can I help plan your trip?'
          : 'I’m the offline guide. Ask me about the demo trips, dates or prices.',
      ],
    ]),
    [busy, B] = S(false)
  let end = R<HTMLDivElement>(null)
  E(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages])
  async function ask(t) {
    if (busy || !t.trim()) return
    B(true)
    M((m) => [...m, ['You', t]])
    let s = t.toLowerCase(),
      r = '',
      d = config.dives.findIndex((x) => s.includes(x[0].toLowerCase()))
    if (d < 0)
      d = /private|signature/.test(s) ? 6 : /coral|explorer/.test(s) ? 1 : 0
    if (/medic|health|safe|pregnan|asthma/.test(s))
      r =
        'Please check personal health and safety questions with a diving medical professional and your instructor.'
    else if (/avail|dates/.test(s)) {
      try {
        let days = await api(
          'calendar?site=' + config.dives[d][6][0] + '&dive=' + d,
        )
        r =
          config.dives[d][0] +
          ' at ' +
          config.sites[config.dives[d][6][0]][0] +
          ' · Next demo dates ' +
          days
            .filter((x) => x.left)
            .slice(0, 4)
            .map((x) => x.day)
            .join(', ')
      } catch {
        r = 'Calendar unavailable.'
      }
    } else if (config.ai)
      try {
        r = (await api('ask', { text: t })).reply
      } catch {}
    if (!r)
      r = /price|package|cost/.test(s)
        ? config.packages
            .map(
              ([k, i]) =>
                k + ' ' + money(config.prices[i] ?? config.dives[i][3]),
            )
            .join(' · ') + ' per guest. Sample AUD prices.'
        : /destination|where|location/.test(s)
          ? 'For coral gardens try the Great Barrier Reef. For the west coast, explore Ningaloo.'
          : /course/.test(s)
            ? 'Try introductory scuba for a half day, or Open Water Diver for a four-day course.'
            : config.faq.find(([q]) =>
                s
                  .split(/\W+/)
                  .some(
                    (word) =>
                      word.length >= 5 && q.toLowerCase().includes(word),
                  ),
              )?.[1] || config.dives[d][0] + ' · ' + config.dives[d][5]
    M((m) => [...m, ['Nereus', r]])
    B(false)
  }
  return (
    <Modal close={close} label="Dive concierge">
      <div className="kicker">Dive concierge</div>
      <h2>Nereus</h2>
      <div className="conversation" aria-live="polite">
        {messages.map(([who, t], i) => (
          <p key={i}>
            <em>{who}</em>
            <br />
            {t}
          </p>
        ))}
        {busy && 'Thinking…'}
        <div ref={end} />
      </div>
      <div className="row">
        {['Beginners', 'Prices', 'Dates', 'Courses'].map((t) => (
          <button key={t} className="txt" onClick={() => ask(t)}>
            {t}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          ask(e.currentTarget.question.value)
          e.currentTarget.reset()
        }}
      >
        <input
          name="question"
          required
          placeholder="Ask about a trip"
          aria-label="Question"
          maxLength={500}
        />
        <div className="row">
          <button className="btn" disabled={busy}>
            Send
          </button>
          <button type="button" className="btn ghost" onClick={() => book()}>
            Book now
          </button>
          <a href="/contact" className="txt" onClick={close}>
            Contact
          </a>
        </div>
      </form>
    </Modal>
  )
}
export function Admin({ config, close, reload }) {
  let [key, K] = S(''),
    [list, L] = S(null),
    [msg, M] = S(''),
    [data, D] = S(JSON.stringify(config, null, 2))
  async function apply(b?) {
    try {
      let v = await api('admin', b, key)
      L(v.records)
      M(b ? 'Saved' : '')
      if (b) reload()
    } catch (e) {
      M(e.message)
    }
  }
  return (
    <Modal close={close} label="Administration">
      <h2>Operations</h2>
      {!list ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            apply()
          }}
        >
          <label>
            Admin key
            <input
              type="password"
              value={key}
              onChange={(e) => K(e.target.value)}
            />
          </label>
          <button className="btn">Sign in</button>
        </form>
      ) : (
        <>
          <details>
            <summary>Catalogue, pricing, capacity & content</summary>
            <p>
              Keep the order and field types. Prices override base fares by
              activity index. Closed dates use YYYY-MM-DD.
            </p>
            <textarea
              aria-label="Catalogue"
              rows={18}
              value={data}
              onChange={(e) => D(e.target.value)}
            />
            <button
              className="btn"
              onClick={() => {
                try {
                  apply(JSON.parse(data))
                } catch {
                  M('Invalid JSON')
                }
              }}
            >
              Save catalogue
            </button>
          </details>
          <h3>Bookings and inbox</h3>
          {list.map((r) => (
            <details key={r.id}>
              <summary>
                {r.kind} · {r.status} ·{' '}
                {new Date(r.created).toLocaleDateString()}
              </summary>
              <p className="reference">{r.id}</p>
              <pre>{JSON.stringify(JSON.parse(r.data), null, 2)}</pre>
              {r.status === 'demo' && (
                <button className="txt" onClick={() => apply({ cancel: r.id })}>
                  Cancel demo
                </button>
              )}
              {r.status === 'new' && (
                <button
                  className="txt"
                  onClick={() => apply({ handled: r.id })}
                >
                  Mark handled
                </button>
              )}
            </details>
          ))}
        </>
      )}
      <p role="status">{msg}</p>
    </Modal>
  )
}
