import { useCallback, useEffect, useRef, useState } from 'react';

import type { Result } from '../types';
import { useSingleFlight, type SingleFlight } from './useSingleFlight';

type Status = 'idle' | 'pending' | 'error';

/**
 * Runs one auth call and tracks its state.
 *
 * - Calls made while another request holds the lock are ignored, so double taps and
 *   parallel sign-in methods cannot both run. Pass one shared lock to every action on a
 *   screen; without it, the action uses its own lock.
 * - Results that arrive after unmount are discarded for UI state. A successful sign-in
 *   that completes after unmount is still a real session on the server.
 */
export function useAuthAction<Args extends unknown[], T>(
  action: (...args: Args) => Promise<Result<T>>,
  onSuccess: (value: T) => void,
  sharedLock?: SingleFlight
) {
  const ownLock = useSingleFlight();
  const lock = sharedLock ?? ownLock;
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(false);
  const onSuccessRef = useRef(onSuccess);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(
    async (...args: Args) => {
      if (!lock.acquire()) {
        return;
      }
      setStatus('pending');
      setError(null);
      try {
        const result = await action(...args);
        if (!mounted.current) {
          return;
        }
        if (result.ok) {
          setStatus('idle');
          onSuccessRef.current(result.value);
        } else {
          setStatus('error');
          setError(result.error.message);
        }
      } finally {
        lock.release();
      }
    },
    [action, lock]
  );

  return {
    run,
    pending: status === 'pending',
    error,
  };
}
