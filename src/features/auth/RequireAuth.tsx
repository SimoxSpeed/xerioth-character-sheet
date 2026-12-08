import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from './AuthProvider'
import { XeriothLoader } from '../../components/XeriothLoader'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <XeriothLoader />
  if (!user) return <Navigate to="/accesso" replace state={{ from: location.pathname }} />
  return <>{children}</>
}
