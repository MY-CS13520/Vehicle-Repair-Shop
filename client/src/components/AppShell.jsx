import { useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { SignOut } from '@phosphor-icons/react'
import { useAuth } from '../auth/AuthContext'
import { Button } from './ui/button'
import { cn } from '../lib/utils'

const NAV_BY_ROLE = {
    Customer: [
        { to: '/customer', label: 'Home' },
        { to: '/customer/bookings', label: 'My Bookings' },
        { to: '/customer/services', label: 'Services' },
        { to: '/customer/vehicles', label: 'Vehicles' },
        { to: '/customer/book', label: 'Book' },
        { to: '/customer/invoices', label: 'Invoices' },
        { to: '/customer/feedback', label: 'My Feedback' },
    ],
    Staff: [
        { to: '/staff', label: 'Home' },
        { to: '/staff/jobs', label: 'My Jobs' },
        { to: '/staff/payslips', label: 'My Payslips' },
    ],
    BranchManager: [
        { to: '/manager', label: 'Home' },
        { to: '/manager/branch', label: 'My Branch' },
        { to: '/manager/staff', label: 'Branch Staff' },
        { to: '/manager/jobs', label: 'Jobs' },
        { to: '/manager/attendance', label: 'Attendance' },
        { to: '/manager/inventory', label: 'Inventory' },
        { to: '/manager/invoices', label: 'Invoices' },
        { to: '/manager/payroll', label: 'Payroll' },
        { to: '/manager/feedback', label: 'Ratings' },
    ],
    SuperAdmin: [
        { to: '/admin', label: 'Home' },
        { to: '/admin/payroll', label: 'Payroll' },
        { to: '/admin/branches', label: 'Branches' },
        { to: '/admin/staff', label: 'Staff' },
        { to: '/admin/attendance', label: 'Attendance' },
        { to: '/admin/bookings', label: 'Bookings' },
        { to: '/admin/inventory', label: 'Inventory' },
        { to: '/admin/invoices', label: 'Invoices' },
        { to: '/admin/feedback', label: 'Ratings' },
    ],
}

const BRAND_BY_ROLE = {
    SuperAdmin: 'Pit lane',
    BranchManager: 'Branch office',
    Staff: 'The bay',
    Customer: 'Service desk',
}

const ROLE_LABEL = {
    SuperAdmin: 'Super Admin',
    BranchManager: 'Branch Manager',
    Staff: 'Staff',
    Customer: 'Customer',
}

const HOME_BY_ROLE = {
    SuperAdmin: '/admin',
    BranchManager: '/manager',
    Staff: '/staff',
    Customer: '/customer',
}

function AppShell({ children }) {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const links = NAV_BY_ROLE[user.role] || []
    const home = HOME_BY_ROLE[user.role]

    useEffect(() => {
        const root = document.getElementById('root')
        if (!root) return undefined
        root.classList.add('shop-root')
        return () => root.classList.remove('shop-root')
    }, [])

    function handleLogout() {
        logout()
        navigate('/login', { replace: true })
    }

    return (
        <div className="shop-shell flex min-h-[100dvh] flex-col" data-role={user.role}>
            <header className="shop-header sticky top-0 z-10">
                <div className="border-b border-safety-mark/80">
                    <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-4 md:px-8 md:py-5">
                        <div className="min-w-0 text-left">
                            <p className="font-archivo text-lg font-medium tracking-tight">
                                {BRAND_BY_ROLE[user.role] || 'Shop'}
                            </p>
                            <p className="font-atkinson text-sm opacity-70">
                                {user.name} — {ROLE_LABEL[user.role] || user.role}
                            </p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleLogout}>
                            <SignOut weight="thin" size={18} aria-hidden />
                            Log out
                        </Button>
                    </div>
                    <nav
                        className="mx-auto flex max-w-[1400px] flex-nowrap gap-x-5 overflow-x-auto px-4 py-2.5 md:px-8"
                        aria-label={BRAND_BY_ROLE[user.role] || 'Shop'}
                    >
                        {links.map((link) => (
                            <NavLink
                                key={link.label}
                                to={link.to}
                                end={link.to === home}
                                className={({ isActive }) =>
                                    cn(
                                        'shop-nav-link shrink-0 font-atkinson text-sm no-underline underline-offset-4 transition-opacity duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:duration-[180ms] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-safety-mark',
                                        isActive ? 'font-medium underline decoration-safety-mark decoration-2' : 'opacity-70 hover:opacity-100',
                                    )
                                }
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </header>
            {children}
        </div>
    )
}

export default AppShell
