import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { API_BASE_URL } from '../config'
import useRealtime from '../realtime/useRealtime'

function InventoryPage() {
  const { token, user } = useAuth()
  const isAdmin = user?.role === 'SuperAdmin'
  const [items, setItems] = useState([])
  const [branches, setBranches] = useState([])
  const [region, setRegion] = useState('')
  const [branchId, setBranchId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [sku, setSku] = useState('')
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('0')
  const [reorderThreshold, setReorderThreshold] = useState('5')
  const [unitCost, setUnitCost] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editThreshold, setEditThreshold] = useState('')
  const [adjustQty, setAdjustQty] = useState({})

  async function load() {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (isAdmin && branchId) params.set('branch', branchId)
      else if (isAdmin && region) params.set('region', region)
      const query = params.toString() ? `?${params.toString()}` : ''

      const res = await fetch(`${API_BASE_URL}/api/inventory${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Failed to load inventory')
        setItems([])
        return
      }
      setItems(data.items || [])

      if (isAdmin) {
        const branchRes = await fetch(`${API_BASE_URL}/api/branches`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const branchData = await branchRes.json().catch(() => ({}))
        setBranches(branchData.branches || [])
      }
    } catch (err) {
      setError('Could not reach the server')
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [token, isAdmin, region, branchId])

  useRealtime(['inventory.changed'], load)

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/inventory`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sku,
          name,
          quantity: Number(quantity),
          reorderThreshold: Number(reorderThreshold),
          unitCost: Number(unitCost),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Create failed')
        return
      }
      setSku('')
      setName('')
      setQuantity('0')
      setReorderThreshold('5')
      setUnitCost('')
      await load()
    } catch (err) {
      setError('Could not reach the server')
    }
  }

  function startEdit(item) {
    setEditingId(item._id)
    setEditName(item.name)
    setEditThreshold(String(item.reorderThreshold))
  }

  function cancelEdit() {
    setEditingId(null)
    setEditName('')
    setEditThreshold('')
  }

  async function handleSave(e, id) {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/inventory/${id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editName,
          reorderThreshold: Number(editThreshold),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Save failed')
        return
      }
      cancelEdit()
      await load()
    } catch (err) {
      setError('Could not reach the server')
    }
  }

  async function handleAdjust(id, kind) {
    setError('')
    const amount = Number(adjustQty[id] || 1)
    try {
      const res = await fetch(`${API_BASE_URL}/api/inventory/${id}/adjust`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          kind === 'receive' ? { receive: amount } : { consume: amount }
        ),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Adjust failed')
        return
      }
      await load()
    } catch (err) {
      setError('Could not reach the server')
    }
  }

  return (
    <main className="inventory-bay">
      <h1>Inventory</h1>
      {isAdmin ? (
        <div className="inventory-filters">
          <label htmlFor="region">Region</label>
          <select
            id="region"
            value={region}
            onChange={(e) => {
              setRegion(e.target.value)
              setBranchId('')
            }}
          >
            <option value="">All</option>
            <option value="Western">Western</option>
            <option value="Central">Central</option>
          </select>
          <label htmlFor="branchId">Branch</label>
          <select
            id="branchId"
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
          >
            <option value="">All</option>
            {(region
              ? branches.filter((b) => b.region === region)
              : branches
            ).map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {!isAdmin ? (
      <form onSubmit={handleCreate}>
        <label htmlFor="sku" style={{ '--i': 0 }}>SKU</label>
        <input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} required style={{ '--i': 0 }} />
        <label htmlFor="name" style={{ '--i': 1 }}>Name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} required style={{ '--i': 1 }} />
        <label htmlFor="quantity" style={{ '--i': 2 }}>Qty</label>
        <input
          id="quantity"
          type="number"
          min="0"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          style={{ '--i': 2 }}
        />
        <label htmlFor="reorderThreshold" style={{ '--i': 3 }}>Threshold</label>
        <input
          id="reorderThreshold"
          type="number"
          min="0"
          value={reorderThreshold}
          onChange={(e) => setReorderThreshold(e.target.value)}
          style={{ '--i': 3 }}
        />
        <label htmlFor="unitCost" style={{ '--i': 4 }}>Unit cost</label>
        <input
          id="unitCost"
          type="number"
          min="0"
          value={unitCost}
          onChange={(e) => setUnitCost(e.target.value)}
          required
          style={{ '--i': 4 }}
        />
        <button type="submit" style={{ '--i': 5 }}>Add item</button>
      </form>
      ) : null}
      {loading ? <p>Loading...</p> : null}
      {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
      {!loading ? (
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Qty</th>
              <th>Threshold</th>
              <th></th>
              <th></th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id}>
                <td>{item.sku}</td>
                <td>
                  {editingId === item._id ? (
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  ) : (
                    item.name
                  )}
                </td>
                <td>{item.quantity}</td>
                <td>
                  {editingId === item._id ? (
                    <input
                      type="number"
                      min="0"
                      value={editThreshold}
                      onChange={(e) => setEditThreshold(e.target.value)}
                    />
                  ) : (
                    item.reorderThreshold
                  )}
                </td>
                <td>
                  {item.quantity <= item.reorderThreshold ? (
                    <span className="stock-lamp text-stamp-red">Low</span>
                  ) : (
                    ''
                  )}
                </td>
                <td>
                  {editingId === item._id ? (
                    <>
                      <button type="button" onClick={(e) => handleSave(e, item._id)}>
                        Save
                      </button>
                      <button type="button" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => startEdit(item)}>
                      Modify
                    </button>
                  )}
                </td>
                <td>
                <input
                    type="number"
                    min="1"
                    value={adjustQty[item._id] || '1'}
                    onChange={(e) =>
                    setAdjustQty({ ...adjustQty, [item._id]: e.target.value })
                    }
                />
                <button type="button" onClick={() => handleAdjust(item._id, 'receive')}>
                    Receive
                </button>
                <button type="button" onClick={() => handleAdjust(item._id, 'consume')}>
                    Consume
                </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </main>
  )
}

export default InventoryPage