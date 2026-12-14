import { useAuth } from '../auth/AuthContext'
import './appShell.css'

function PageHeading({ title, subtitle, kicker }) {
    const { user } = useAuth()

    if (user?.role !== 'SuperAdmin') {
        return <h1>{title}</h1>
    }

    return (
        <div className="page-heading">
            {kicker ? <p className="page-heading__kicker">{kicker}</p> : null}
            <h1 className="page-heading__title">{title}</h1>
            {subtitle ? (
                <p className="page-heading__subtitle">{subtitle}</p>
            ) : null}
        </div>
    )
}

export default PageHeading
