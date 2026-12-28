// The proof the shared intake (unboundoperators.app/api/contact) asks for with each
// lead. A GET answers { t: "<string>" } or { t: null }; the server measures how long
// the form was open from that moment, so the proof is requested when the form or gate
// becomes visible, never at submit.
//
// It fails open: a failed GET, a slow one, or any other answer leaves the proof
// undefined and the form submits exactly as before, without `t`. Nothing waits on it.
// No credentials and no custom headers, so the request needs no CORS preflight.

import React from 'react';
import { LEAD_ENDPOINT } from './lead';

/**
 * Requests the proof once, the first time `visible` is true, and returns it once it
 * arrives. Pass it to sendLead() as `proof`.
 */
export function useFormProof(visible = true): string | undefined {
  const [proof, setProof] = React.useState<string>();
  // A ref, not an effect cleanup, so a remounted effect never asks twice.
  const asked = React.useRef(false);

  React.useEffect(() => {
    if (!visible || asked.current) return;
    asked.current = true;
    // npm run dev:mock sends no lead, so it asks for no proof either.
    if (import.meta.env.MODE === 'mock') return;
    fetch(LEAD_ENDPOINT, { method: 'GET', credentials: 'omit' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        const t = data && typeof data === 'object' ? (data as { t?: unknown }).t : undefined;
        if (typeof t === 'string' && t) setProof(t);
      })
      .catch(() => {});
  }, [visible]);

  return proof;
}
