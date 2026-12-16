/* =====================================================================
   A tiny in-memory store shared by all four views.
   - getState() / setState() are used by actions and the simulation.
   - useSim() is the React hook: any component using it re-renders
     whenever the state changes (e.g. every simulation tick).
   ===================================================================== */
import { useSyncExternalStore } from 'react';
import type { Ambulance, Incident, SimState } from './types';
import { createInitialState } from './initialState';

let state: SimState = createInitialState();
const listeners = new Set<() => void>();

export function getState(): SimState {
  return state;
}

export function setState(update: (s: SimState) => SimState) {
  state = update(state);
  listeners.forEach((listener) => listener());
}

export function patchAmbulance(id: string, patch: Partial<Ambulance>) {
  setState((s) => ({
    ...s,
    ambulances: s.ambulances.map((a) => (a.id === id ? { ...a, ...patch } : a)),
  }));
}

export function patchIncident(id: string, patch: Partial<Incident>) {
  setState((s) => ({
    ...s,
    incidents: s.incidents.map((i) => (i.id === id ? { ...i, ...patch } : i)),
  }));
}

/** Put everything back to the seed data (used by "Reset" and "Run demo"). */
export function resetState() {
  setState((s) => ({ ...createInitialState(), view: s.view }));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSim(): SimState {
  return useSyncExternalStore(subscribe, getState);
}
