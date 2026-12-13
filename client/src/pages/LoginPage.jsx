import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useEffect, useState } from 'react'
import { homePathForRole } from '../auth/homePath'
import { API_BASE_URL } from '../config'
import { Button } from '../components/ui/button'
import { SignIn } from '@phosphor-icons/react'

function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
      const root = document.getElementById('root')
      if (!root) return undefined
      root.classList.add('shop-root')
      return () => root.classList.remove('shop-root')
    }, [])

    async function handleSubmit(e) {
      e.preventDefault()
      setError('')
      setLoading(true)

      try{
        const res = await fetch(`${API_BASE_URL}/api/auth/login`,{
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })

        const data = await res.json().catch(() => ({}))

        if (!res.ok) {
          setError(data.message || 'Login failed')
          return
        }

        login(data.token, data.user)
        navigate(homePathForRole(data.user.role), { replace: true })
      } catch {
        setError('could not reach server')
      } finally {
        setLoading(false)
      }
    }


    return (
      <div className="shop-counter flex min-h-[100dvh] items-center justify-center px-4 py-16 md:py-24">
      <main className="w-full max-w-md reveal">
      <p className="font-archivo text-sm [font-stretch:85%]">Vehicle Repair Shop</p>
      <h1>Front counter</h1>
      <p className="mb-4 max-w-prose">Sign in to your desk, bay, office, or pit lane.</p>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error ? <p className="shop-stamp text-stamp-red">{error}</p> : null}
        <Button type="submit" disabled={loading}>
          <SignIn weight="thin" size={18} aria-hidden />
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
      <p>
        <Link to="/register">Create an account</Link>
      </p>
    </main>
    </div>
    )
}

export default LoginPage
