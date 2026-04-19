import { useState, useCallback } from 'react'
import { Employee } from '../types'

const STORAGE_KEY = 'arc_payroll_employees'

function load(): Employee[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist(employees: Employee[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(employees))
}

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>(load)

  const addEmployee = useCallback((data: Omit<Employee, 'id' | 'createdAt'>) => {
    const emp: Employee = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    setEmployees(prev => {
      const next = [...prev, emp]
      persist(next)
      return next
    })
    return emp
  }, [])

  const updateEmployee = useCallback((id: string, updates: Partial<Employee>) => {
    setEmployees(prev => {
      const next = prev.map(e => (e.id === id ? { ...e, ...updates } : e))
      persist(next)
      return next
    })
  }, [])

  const deleteEmployee = useCallback((id: string) => {
    setEmployees(prev => {
      const next = prev.filter(e => e.id !== id)
      persist(next)
      return next
    })
  }, [])

  const getEmployeeById = useCallback(
    (id: string) => employees.find(e => e.id === id),
    [employees]
  )

  const getDueToday = useCallback(() => {
    const today = new Date().getDate()
    return employees.filter(e => e.paymentDay === today)
  }, [employees])

  const getDueThisMonth = useCallback(() => {
    const today = new Date().getDate()
    return employees.filter(e => e.paymentDay >= today)
  }, [employees])

  const getNextPayDate = useCallback(() => {
    if (employees.length === 0) return null
    const today = new Date().getDate()
    const daysInMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth() + 1,
      0
    ).getDate()
    const upcomingDays = employees
      .map(e => e.paymentDay)
      .filter(d => d >= today && d <= daysInMonth)
    if (upcomingDays.length === 0) return null
    return Math.min(...upcomingDays)
  }, [employees])

  return {
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployeeById,
    getDueToday,
    getDueThisMonth,
    getNextPayDate,
  }
}
