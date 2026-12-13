import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

const NEXT = {
    Open: ['InProgress', 'Cancelled'],
    InProgress: ['WaitingParts', 'Completed', 'Cancelled'],
    WaitingParts: ['InProgress', 'Completed', 'Cancelled'],
    Completed: [],
    Cancelled: [],
}

function StaffJobDetailPage() {
    const { id } = useParams()
    const { token } = useAuth()
    const [workOrder, setWorkOrder] = useState(null)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)
    const [labourNotes, setLabourNotes] = useState('')
    const [editingNotes, setEditingNotes] = useState(false)
    const [stock, setStock] = useState([])
    const [partId, setPartId] = useState('')
    const [partQty, setPartQty] = useState('1')

    async function load() {
        setLoading(true)
        setError('')
        try {
            const res= await fetch(`${API_BASE_URL}/api/bookings/${id}/work-order`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setWorkOrder(null)
                if (res.status === 404) {
                    setError('')
                    return
                }
                setError(data.message || 'Failed to load job')
                return
            }
            setWorkOrder(data.workOrder)
            setLabourNotes(data.workOrder.labourNotes || '')
            setEditingNotes(false)

            const invRes = await fetch(`${API_BASE_URL}/api/inventory`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const invData = await invRes.json().catch(() => ({}))
            const list = invData.items || []
            setStock(list)
            if (!partId && list[0]) {
                setPartId(list[0]._id)
            }
        } catch (err) {
            setError('Could not reach the server')
            setWorkOrder(null)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [id, token])

    useRealtime(['workOrder.changed', 'booking.changed', 'inventory.changed'], load)

    async function handleStart() {
        setError('')
        try {
            const res = await fetch(`${API_BASE_URL}/api/bookings/${id}/work-order`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Could not start job')
                return
            }
            setWorkOrder(data.workOrder)
            setLabourNotes(data.workOrder.labourNotes || '')
        } catch (err) {
            setError('Could not reach the server')
        }
    }

    async function handleStatus(status) {
        setError('')
        const isComplete = status === 'Completed'
        const url = isComplete
            ? `${API_BASE_URL}/api/bookings/${id}/work-order/complete`
            : `${API_BASE_URL}/api/bookings/${id}/work-order/status`
        
        try {
            const res =await fetch(url, {
                method: isComplete ? 'POST' : 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: isComplete ? undefined : JSON.stringify({ status }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Update failed')
                return
            }
            setWorkOrder(data.workOrder)
        } catch (err) {
            setError('Could not reach the server')
        }
    }

    async function handleNotes(e) {
        e.preventDefault()
        setError('')
        try {
            const res = await fetch(`${API_BASE_URL}/api/bookings/${id}/work-order/notes`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ labourNotes }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Save notes failed')
                return
            }
            setWorkOrder(data.workOrder)
            setLabourNotes(data.workOrder.labourNotes || '')
            setEditingNotes(false)
        } catch (err) {
            setError('Could not reach the server')
        }
    }

    async function handleAddPart(e) {
        e.preventDefault()
        setError('')
        const item = stock.find((s) => String(s._id) === String(partId))
        if (!item) {
            setError('Select a part')
            return
        }
        try {
            const res = await fetch(`${API_BASE_URL}/api/bookings/${id}/work-order/parts`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: item.name,
                    sku: item.sku,
                    quantity: Number(partQty) || 1,
                    inventoryItem: item._id,
                }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || 'Add part failed')
                return
            }
            setWorkOrder(data.workOrder)
        } catch (err) {
            setError('Could not reach the server')
        }
    }

    if (loading) {
        return (
            <main>
                <p>Loading...</p>
            </main>
        )
    }

    if (!workOrder) {
        return (
            <main>
                <h1>Job</h1>
                <p>
                    <Link to="/staff/jobs">Back to jobs</Link>
                </p>
                <p>No work order yet. The booking must be Confirmed, then start the job.</p>
                {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
                <button type="button" onClick={handleStart}>
                    Start job
                </button>
            </main>
        )
    }

    const buttons = NEXT[workOrder.status] || []

    return (
        <main>
        <h1>Job</h1>
        <p>
          <Link to="/staff/jobs">Back to jobs</Link>
        </p>
        <p>
          Status:{' '}
          <span
            className={
              workOrder.status === 'InProgress' || workOrder.status === 'WaitingParts'
                ? 'status-lamp is-lit'
                : undefined
            }
          >
            {workOrder.status}
          </span>
        </p>
        <h2>Timeline</h2>
        <ul>
          {(workOrder.statusHistory || []).map((h, i) => (
            <li key={i}>
              {h.status} — {String(h.changedAt)}
            </li>
          ))}
        </ul>
        {buttons.map((s) => (
          <button key={s} type="button" onClick={() => handleStatus(s)}>
            {s}
          </button>
        ))}

        <form onSubmit={handleNotes}>
        <label htmlFor="labourNotes">Labour notes</label>
        <textarea
            id="labourNotes"
            value={labourNotes}
            readOnly={!editingNotes}
            onChange={(e) => setLabourNotes(e.target.value)}
        />
        {editingNotes ? (
          <>
            <button type="submit">Save notes</button>
            <button
              type="button"
              onClick={() => {
                setLabourNotes(workOrder.labourNotes || '')
                setEditingNotes(false)
              }}
            >
              Cancel
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setEditingNotes(true)}>
            Modify
          </button>
        )}
        </form>

        <h2>Parts</h2>
        <ul>
          {(workOrder.partsUsed || []).map((p, i) => (
            <li key={i}>
              {p.sku} {p.name} × {p.quantity || 1}
            </li>
          ))}
        </ul>
        {workOrder.status !== 'Completed' && workOrder.status !== 'Cancelled' ? (
          <form onSubmit={handleAddPart}>
            <label htmlFor="partId">Part</label>
            <select
              id="partId"
              value={partId}
              onChange={(e) => setPartId(e.target.value)}
            >
              {stock.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.sku} — {s.name} (qty {s.quantity})
                </option>
              ))}
            </select>
            <label htmlFor="partQty">Qty</label>
            <input
              id="partQty"
              type="number"
              min="1"
              value={partQty}
              onChange={(e) => setPartQty(e.target.value)}
            />
            <button type="submit">Add part</button>
          </form>
        ) : null}

        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
      </main>        
    )
}

export default StaffJobDetailPage