import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function InvoiceDetailPage() {
    const { id } = useParams()
    const { token } = useAuth()
    const [invoice, setInvoice] = useState(null)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)
    const [paying, setPaying] = useState(false)

    async function load() {
        setLoading(true)
        setError('')
        try {
            const res = await fetch(`${API_BASE_URL}/api/invoices/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Failed to load invoice')
                setInvoice(null)
                return
            }
            setInvoice(data.invoice)
        } catch (err) {
            setError('Could not reach the server')
            setInvoice(null)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [id, token])

    useRealtime(['invoice.changed', 'payment.changed'], load)

    async function handlePay() {
        setError('')
        setPaying(true)
        try {
            const res = await fetch(`${API_BASE_URL}/api/invoices/${id}/checkout`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Checkout failed')
                return
            }
            window.location.href = data.url
        } catch(err) {
            setError('Could not reach the server')
        } finally {
            setPaying(false)
        }
    }

    if (loading) {
        return (
            <main>
                <p>Loading...</p>
            </main>
        )
    }

    if (!invoice) {
        return (
          <main>
            <h1>Invoice</h1>
            <p className="shop-stamp text-stamp-red">{error || 'Not found'}</p>
            <Link to="/customer/invoices">Back to list</Link>
          </main>        
        )
    }

    const lines = invoice.lineItemSchema || []

    return (
        <main>
        <h1>Invoice</h1>
        <p>
          <Link to="/customer/invoices">Back to list</Link>
        </p>
        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
        <p>
          Status:{' '}
          <span className={invoice.status === 'Unpaid' ? 'status-lamp is-lit' : undefined}>
            {invoice.status}
          </span>
        </p>
        <p>Total: {invoice.total}</p>
        {invoice.status === 'Unpaid' ? (
        <p>
            <button type="button" disabled={paying} onClick={handlePay}>
            {paying ? 'Redirecting...' : 'Pay now'}
            </button>
        </p>
        ) : null}
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, i) => (
              <tr key={i}>
                <td>{line.description}</td>
                <td>{line.quantity}</td>
                <td>{line.unitPrice}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>        
    )
}

export default InvoiceDetailPage