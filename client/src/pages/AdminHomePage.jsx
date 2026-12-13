import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'

const boardLinkClass =
    'font-atkinson text-night-ink underline decoration-safety-mark decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-safety-mark'

function AdminHomePage() {
    const { token } = useAuth()
    const [branches, setBranches] = useState([])
    const [invoices, setInvoices] = useState([])
    const [payslips, setPayslips] = useState([])
    const [average, setAverage] = useState(0)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const headers = { Authorization: `Bearer ${token}` }
            const [bRes, iRes, pRes, fRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/branches`, { headers }),
                fetch(`${API_BASE_URL}/api/invoices`, { headers }),
                fetch(`${API_BASE_URL}/api/payroll/payslips`, { headers }),
                fetch(`${API_BASE_URL}/api/feedback/aggregates`, { headers }),
            ])
            const bData = await bRes.json().catch(() => ({}))
            const iData = await iRes.json().catch(() => ({}))
            const pData = await pRes.json().catch(() => ({}))
            const fData = await fRes.json().catch(() => ({}))
            if (!bRes.ok || !iRes.ok || !pRes.ok || !fRes.ok) {
                setError('Failed to load the dashboard')
                return
            }
            setBranches(bData.branches || [])
            setInvoices(iData.invoices || [])
            setPayslips(pData.payslips || [])
            setAverage(fData.average ?? 0)
        } catch (err) {
            setError('Could not reach the server')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [token])

    useRealtime(
        ['branch.changed', 'invoice.changed', 'payroll.changed', 'feedback.changed'],
        load,
    )

    const byRegion = {}
    for (const b of branches) {
        const r = b.region || 'Unknown'
        byRegion[r] = (byRegion[r] || 0) + 1
    }

    const paid = invoices.filter((inv) => inv.status === 'Paid')
    const revenue = paid.reduce((sum, inv) => sum + (inv.total || 0), 0)

    const pendingPayroll = payslips.filter(
        (p) => p.status === 'Draft' || p.status === 'Approved',
    ).length

    const regionEntries = Object.entries(byRegion)

    return (
        <main className="reveal">
            <h1 className="font-archivo text-3xl font-medium tracking-tight text-night-ink md:text-5xl" style={{ '--i': 0 }}>
                Pit board
            </h1>
            <p className="mt-4 max-w-[65ch] font-atkinson text-base leading-relaxed text-pit-asphalt" style={{ '--i': 1 }}>
                Regional bays, paid till, waiting payslips, and inspection score. Shop hours 09:00–17:30.
            </p>

            {loading ? (
                <p className="mt-8 font-atkinson text-pit-asphalt">Loading the board…</p>
            ) : null}

            {error ? (
                <div className="mt-8 max-w-prose">
                    <p className="shop-stamp font-atkinson text-stamp-red">{error}</p>
                    <Button className="mt-3" variant="outline" onClick={load}>
                        Try again
                    </Button>
                </div>
            ) : null}

            {!loading && !error ? (
                <>
                    <section className="mt-16 md:mt-24" aria-labelledby="bays-heading" style={{ '--i': 2 }}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h2 id="bays-heading" className="font-atkinson text-base text-pit-asphalt">
                                Bays by region
                            </h2>
                            <Link className={boardLinkClass} to="/admin/branches">
                                Branches
                            </Link>
                        </div>
                        {regionEntries.length === 0 ? (
                            <p className="mt-3 max-w-prose font-atkinson text-pit-asphalt">
                                No branches yet.{' '}
                                <Link className={boardLinkClass} to="/admin/branches">
                                    Open Branches
                                </Link>{' '}
                                to add the first.
                            </p>
                        ) : (
                            <ul className="bezel mt-6 flex list-none flex-col overflow-hidden p-0 sm:flex-row">
                                {regionEntries.map(([region, count]) => (
                                    <li
                                        key={region}
                                        className="relative flex min-h-28 flex-col justify-between border-b border-pit-asphalt/20 bg-[repeating-linear-gradient(180deg,#e4e8e1_0_18px,#dce2d8_18px_19px)] px-4 py-3 last:border-b-0 sm:min-h-40 sm:border-b-0 sm:border-r sm:last:border-r-0"
                                        style={{ flexGrow: count, flexBasis: 0 }}
                                    >
                                        <span
                                            className="absolute inset-y-0 left-0 w-1.5 bg-safety-mark"
                                            aria-hidden
                                        />
                                        <span className="pl-2 font-atkinson text-base text-pit-asphalt">
                                            {region}
                                        </span>
                                        <span className="pl-2 font-archivo text-5xl font-semibold tabular-nums leading-none text-night-ink [font-stretch:75%]">
                                            {count}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <div className="mt-16 grid items-stretch gap-10 md:mt-24 md:grid-cols-[minmax(0,1.65fr)_minmax(12rem,0.9fr)]" style={{ '--i': 3 }}>
                        <article className="bezel">
                        <div className="bezel-inner relative px-6 py-8 sm:px-10 sm:py-10">
                            <div
                                className="pointer-events-none absolute inset-y-3 left-0 w-7 border-r border-dashed border-pit-asphalt/35"
                                aria-hidden
                            />
                            <p className="pl-5 font-archivo text-sm text-pit-asphalt [font-stretch:85%]">
                                Work order · paid till
                            </p>
                            <p className="mt-2 pl-5 font-archivo text-5xl font-semibold tabular-nums leading-none text-night-ink [font-stretch:80%] sm:text-6xl">
                                {revenue.toLocaleString()}
                            </p>
                            <p className="mt-3 max-w-prose pl-5 font-atkinson text-sm text-pit-asphalt">
                                From paid invoices across all branches.
                            </p>
                            <p className="mt-4 pl-5">
                                <Link className={boardLinkClass} to="/admin/invoices">
                                    Open invoices
                                </Link>
                            </p>
                        </div>
                        </article>

                        <div className="flex flex-col gap-8 sm:flex-row lg:flex-col">
                            <article className="flex flex-1 items-center justify-center">
                                <div className="rotate-[-7deg] border-[3px] border-double border-stamp-red px-5 py-4 text-center text-stamp-red motion-reduce:rotate-0">
                                    <Badge variant="stamp">Waiting</Badge>
                                    <p className="mt-2 font-archivo text-4xl font-semibold tabular-nums leading-none [font-stretch:80%]">
                                        {pendingPayroll}
                                    </p>
                                    <p className="mt-1 font-atkinson text-sm">Payslips waiting</p>
                                    <p className="mt-2">
                                        <Link
                                            className="font-atkinson text-stamp-red underline decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-safety-mark"
                                            to="/admin/payroll"
                                        >
                                            Open payroll
                                        </Link>
                                    </p>
                                </div>
                            </article>
                            <article className="flex flex-1 flex-col justify-center border-l-4 border-tube-green pl-4">
                                <p className="font-atkinson text-sm text-pit-asphalt">Inspection score</p>
                                <p className="mt-1 font-archivo text-4xl font-semibold tabular-nums leading-none text-tube-green [font-stretch:80%]">
                                    {Number(average).toFixed(1)}
                                </p>
                                <p className="mt-1">
                                    <Badge variant="score">Average rating</Badge>
                                </p>
                                <p className="mt-3">
                                    <Link className={boardLinkClass} to="/admin/feedback">
                                        Open ratings
                                    </Link>
                                </p>
                            </article>
                        </div>
                    </div>
                </>
            ) : null}
        </main>
    )
}

export default AdminHomePage
