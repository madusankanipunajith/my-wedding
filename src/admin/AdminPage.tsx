import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { AdminRsvp, AdminRsvpsBody } from '../lib/admin'
import { MESSAGES } from '../lib/rsvp'
import { fetchRsvps, session, setApproval, type Failure } from './adminApi'
import { downloadCsv, formatColombo } from './csv'

const LOGO = '/brand/logo-madhu.svg'

const FAILURE_TEXT: Record<Failure['kind'], string> = {
  wrong: 'Wrong password',
  limited: MESSAGES.rateLimited,
  failed: "Couldn't load — please try again",
}

const TOGGLE_FAILED = "Couldn't update — please try again"
const WISH_CHANGED = 'This wish changed — reload to see it'

const buttonBase =
  'label-caps inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-7 transition-colors duration-200 disabled:cursor-wait disabled:opacity-60'
const primaryButton = `${buttonBase} bg-primary text-on-primary hover:bg-ink`
const ghostButton = `${buttonBase} border border-accent bg-transparent text-primary hover:bg-surface-alt`

type View =
  | { kind: 'locked'; error: string | null; busy: boolean }
  | { kind: 'ready'; password: string; data: AdminRsvpsBody }

export default function AdminPage() {
  const [view, setView] = useState<View>({ kind: 'locked', error: null, busy: session.get() !== null })

  useEffect(() => {
    document.title = 'Admin · Madhusanka & Madhumadhavi'
    const stored = session.get()
    if (stored) void signIn(stored)
  }, [])

  async function signIn(password: string) {
    setView({ kind: 'locked', error: null, busy: true })
    const outcome = await fetchRsvps(password)
    if (outcome.kind === 'ok') {
      session.set(password)
      setView({ kind: 'ready', password, data: outcome.data })
    } else {
      if (outcome.kind === 'wrong') session.clear()
      setView({ kind: 'locked', error: FAILURE_TEXT[outcome.kind], busy: false })
    }
  }

  function signOut(error: string | null = null) {
    session.clear()
    setView({ kind: 'locked', error, busy: false })
  }

  return (
    <div className="min-h-svh bg-surface text-ink">
      {view.kind === 'locked' ? (
        <PasswordGate error={view.error} busy={view.busy} onSubmit={signIn} />
      ) : (
        <Dashboard
          password={view.password}
          data={view.data}
          onApproved={(id, approved) =>
            setView((prev) =>
              prev.kind === 'ready'
                ? {
                    ...prev,
                    data: {
                      ...prev.data,
                      rsvps: prev.data.rsvps.map((r) => (r.id === id ? { ...r, wishApproved: approved } : r)),
                    },
                  }
                : prev,
            )
          }
          onSignOut={() => signOut()}
          onWrongPassword={() => signOut(FAILURE_TEXT.wrong)}
        />
      )}
    </div>
  )
}

function PasswordGate({
  error,
  busy,
  onSubmit,
}: {
  error: string | null
  busy: boolean
  onSubmit: (password: string) => void
}) {
  const [password, setPassword] = useState('')
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (error) input.current?.focus()
  }, [error])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password && !busy) onSubmit(password)
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-card flex-col items-center justify-center px-gutter py-12">
      <img src={LOGO} alt="Madhu" width={240} height={61} className="mb-10 h-auto w-60" />
      <form onSubmit={submit} className="w-full" aria-label="Sign in">
        <label htmlFor="admin-password" className="label-caps mb-1.5 block text-ink-muted">
          Password
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            ref={input}
            id="admin-password"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? 'admin-password-error' : undefined}
            className={`block min-h-12 w-full flex-1 rounded-md border bg-transparent px-3 text-body text-ink outline-none focus:border-primary ${error ? 'border-error' : 'border-border'}`}
          />
          <button type="submit" disabled={busy} aria-busy={busy || undefined} className={primaryButton}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
        {error && (
          <p id="admin-password-error" role="alert" className="mt-2 text-sm text-error">
            {error}
          </p>
        )}
      </form>
    </main>
  )
}

interface DashboardProps {
  password: string
  data: AdminRsvpsBody
  onApproved: (id: number, approved: boolean) => void
  onSignOut: () => void
  onWrongPassword: () => void
}

function Dashboard({ password, data, onApproved, onSignOut, onWrongPassword }: DashboardProps) {
  const { totals, rsvps } = data
  const wishes = rsvps.filter((r) => r.wish !== null)

  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-gutter py-3 md:px-gutter-desktop">
          <img src={LOGO} alt="Madhu" width={160} height={40} className="h-auto w-36 md:w-40" />
          <button type="button" onClick={onSignOut} className={ghostButton}>
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-content space-y-12 px-gutter py-10 md:px-gutter-desktop">
        <section aria-labelledby="totals-title">
          <h1 id="totals-title" className="font-display text-display-md font-medium text-primary">
            Totals
          </h1>
          <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Total label="Families attending" value={totals.families} />
            <Total label="Total guests" value={totals.guests} />
            <Total label="Bride side" value={totals.bride} />
            <Total label="Groom side" value={totals.groom} />
          </dl>
        </section>

        <section aria-labelledby="rsvps-title">
          <h2 id="rsvps-title" className="font-display text-display-md font-medium text-primary">
            RSVPs <span className="text-ink-muted">({rsvps.length})</span>
          </h2>
          <RsvpTable rsvps={rsvps} />
        </section>

        <section aria-labelledby="wishes-title">
          <h2 id="wishes-title" className="font-display text-display-md font-medium text-primary">
            Wishes <span className="text-ink-muted">({wishes.length})</span>
          </h2>
          {wishes.length === 0 ? (
            <p className="mt-4 text-ink-muted">No wishes yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {wishes.map((r) => (
                <WishRow
                  key={r.id}
                  rsvp={r}
                  password={password}
                  onWrongPassword={onWrongPassword}
                  onApproved={(approved) => onApproved(r.id, approved)}
                />
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Export">
          <button type="button" onClick={() => downloadCsv(rsvps)} className={primaryButton}>
            Export CSV
          </button>
        </section>
      </main>
    </>
  )
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4 shadow-card">
      <dt className="label-caps text-ink-muted">{label}</dt>
      <dd className="mt-2 font-display text-countdown-digit font-medium text-primary">{value}</dd>
    </div>
  )
}

function RsvpTable({ rsvps }: { rsvps: readonly AdminRsvp[] }) {
  if (rsvps.length === 0) return <p className="mt-4 text-ink-muted">No RSVPs yet.</p>

  const th = 'label-caps whitespace-nowrap px-3 py-3 text-left font-medium text-ink-muted'
  const td = 'whitespace-nowrap px-3 py-3 align-top'

  return (
    <div
      className="mt-4 overflow-x-auto rounded-lg border border-border"
      role="region"
      aria-labelledby="rsvps-title"
      tabIndex={0}
    >
      <table className="w-full border-collapse text-sm">
        <thead className="bg-surface-alt">
          <tr>
            <th scope="col" className={th}>Name</th>
            <th scope="col" className={th}>Phone</th>
            <th scope="col" className={th}>Attending</th>
            <th scope="col" className={`${th} text-right`}>Guests</th>
            <th scope="col" className={th}>Side</th>
            <th scope="col" className={th}>Last updated</th>
          </tr>
        </thead>
        <tbody>
          {rsvps.map((r) => (
            <tr key={r.id} className="border-t border-border">
              <td className={`${td} whitespace-normal font-medium`}>{r.fullName}</td>
              <td className={td}>
                <a
                  href={`tel:${r.phone}`}
                  className="-my-3 inline-flex min-h-12 items-center text-primary underline-offset-2 hover:underline"
                >
                  {r.phone}
                </a>
              </td>
              <td className={td}>
                {r.attending ? (
                  <span className="rounded-full bg-highlight-soft px-2.5 py-1 text-ink">Yes</span>
                ) : (
                  <span className="text-ink-muted">No</span>
                )}
              </td>
              <td className={`${td} text-right tabular-nums`}>{r.guestCount}</td>
              <td className={`${td} capitalize`}>{r.side}</td>
              <td className={`${td} tabular-nums text-ink-muted`}>{formatColombo(r.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface WishRowProps {
  rsvp: AdminRsvp
  password: string
  onApproved: (approved: boolean) => void
  onWrongPassword: () => void
}

function WishRow({ rsvp, password, onApproved, onWrongPassword }: WishRowProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const approved = rsvp.wishApproved
  const errorId = `wish-${rsvp.id}-error`

  async function toggle() {
    if (busy) return
    const previous = approved
    setBusy(true)
    setError(null)
    onApproved(!previous)
    const outcome = await setApproval(password, rsvp.id, !previous, rsvp.wish ?? '')
    setBusy(false)
    if (outcome.kind === 'ok') return
    onApproved(previous)
    if (outcome.kind === 'wrong') onWrongPassword()
    else setError(outcome.kind === 'changed' ? WISH_CHANGED : TOGGLE_FAILED)
  }

  return (
    <li className="rounded-lg border border-border border-l-[3px] border-l-accent bg-surface p-4 shadow-card">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-display text-quote font-medium whitespace-pre-line break-words text-ink italic">
            “{rsvp.wish}”
          </p>
          <p className="label-caps mt-2 text-ink-muted">{rsvp.fullName}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span
            className={`label-caps rounded-full px-3 py-1 ${approved ? 'bg-highlight-soft text-ink' : 'bg-surface-alt text-ink-muted'}`}
          >
            {approved ? 'Shown' : 'Hidden'}
          </span>
          <button
            type="button"
            onClick={toggle}
            disabled={busy}
            aria-busy={busy || undefined}
            aria-describedby={error ? errorId : undefined}
            aria-label={`${approved ? 'Hide' : 'Approve'} the wish from ${rsvp.fullName}`}
            className={approved ? ghostButton : primaryButton}
          >
            {approved ? 'Hide' : 'Approve'}
          </button>
        </div>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </li>
  )
}
