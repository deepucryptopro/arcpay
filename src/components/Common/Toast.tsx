import React, { createContext, useContext, useReducer, useCallback } from 'react'
import { ToastMessage, ToastType } from '../../types'

interface State { toasts: ToastMessage[] }
type Action =
  | { type: 'ADD'; payload: ToastMessage }
  | { type: 'REMOVE'; payload: string }

const Ctx = createContext<{
  addToast: (type: ToastType, title: string, message?: string) => void
  removeToast: (id: string) => void
} | null>(null)

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD':    return { toasts: [...state.toasts, action.payload] }
    case 'REMOVE': return { toasts: state.toasts.filter(t => t.id !== action.payload) }
    default:       return state
  }
}

const ICONS: Record<ToastType, string> = {
  success: '✓', error: '✕', warning: '⚠', info: 'ℹ',
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { toasts: [] })

  const addToast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = crypto.randomUUID()
    dispatch({ type: 'ADD', payload: { id, type, title, message } })
    setTimeout(() => dispatch({ type: 'REMOVE', payload: id }), 5000)
  }, [])

  const removeToast = useCallback((id: string) => {
    dispatch({ type: 'REMOVE', payload: id })
  }, [])

  return (
    <Ctx.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="toast-container">
        {state.toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <div className="toast-icon">{ICONS[t.type]}</div>
            <div className="toast-content">
              <div className="toast-title">{t.title}</div>
              {t.message && <div className="toast-message">{t.message}</div>}
            </div>
            <button className="toast-close" onClick={() => removeToast(t.id)}>✕</button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
