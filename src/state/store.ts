import { useSyncExternalStore } from 'react'
import type { AccessRequest, ActivityEvent, Agent, Environment, IntegrationState, Notification } from '@/domain/types'
import { seedAccessRequests, seedActivity, seedIntegrations, seedNotifications } from '@/data/seed'

const KEY = 'declan.state.v1'

export interface Prefs { sidebarCollapsed: boolean; environment: Environment | 'all'; org: string; role: 'developer' | 'admin' }
export interface AppState {
  localAgents: Agent[]
  accessRequests: AccessRequest[]
  activity: ActivityEvent[]
  integrations: IntegrationState[]
  notifications: Notification[]
  readNotifications: string[]
  gatewayPublications: Record<string, { at: string; route: string }>
  prefs: Prefs
}

const initial = (): AppState => ({
  localAgents: [],
  accessRequests: structuredClone(seedAccessRequests),
  activity: structuredClone(seedActivity),
  integrations: structuredClone(seedIntegrations),
  notifications: structuredClone(seedNotifications),
  readNotifications: [],
  gatewayPublications: {},
  prefs: { sidebarCollapsed: false, environment: 'all', org: 'Contoso Industries', role: 'admin' },
})

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial(), ...JSON.parse(raw) }
  } catch { /* storage unavailable or corrupt: fall back to seed */ }
  return initial()
}

let state: AppState = load()
const listeners = new Set<() => void>()

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* quota or private mode */ }
}

export const getState = () => state
export function setState(patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  persist()
  listeners.forEach((l) => l())
}
export const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }
export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state))
}
export function resetDemoData() {
  state = initial()
  persist()
  listeners.forEach((l) => l())
}
export function logActivity(e: Omit<ActivityEvent, 'id' | 'at'>) {
  setState((s) => ({ activity: [{ ...e, id: `ev-${Math.random().toString(36).slice(2, 8)}`, at: new Date().toISOString() }, ...s.activity].slice(0, 200) }))
}
export function setPrefs(p: Partial<Prefs>) { setState((s) => ({ prefs: { ...s.prefs, ...p } })) }
