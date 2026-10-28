import React from "react"
import { useAuthStore } from "../../store/authStore"

/**
 * A wrapper component that only renders its children if the current user
 * has one of the allowed roles.
 * Admin always has access to everything.
 */
export default function RequireRole({ allowedRoles, children }) {
  const { hasRole } = useAuthStore()

  if (!hasRole(allowedRoles)) {
    return null
  }

  return <>{children}</>
}
