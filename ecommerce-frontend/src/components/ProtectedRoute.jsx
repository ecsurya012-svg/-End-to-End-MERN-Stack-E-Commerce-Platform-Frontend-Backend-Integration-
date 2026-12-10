import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/Loader'

/**
 * Guards authenticated routes and optionally restricts by role.
 * Usage: <Route element={<ProtectedRoute roles={['admin']} />}>…</Route>
 * The requested location is kept in route state so Login can return the user there.
 */
export default function ProtectedRoute({ roles, children }) {
  const { user, initialized } = useSelector((state) => state.auth)
  const location = useLocation()

  if (!initialized) return <PageLoader label="Checking your session…" />

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />
  }

  return children ?? <Outlet />
}
