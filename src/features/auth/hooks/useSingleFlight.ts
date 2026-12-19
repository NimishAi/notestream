import { useMemo, useRef } from 'react';

/**
 * Allows only one request at a time. `acquire` returns false while a request holds the lock.
 * The check happens synchronously, so two taps in the same frame cannot both start a request.
 */
export type SingleFlight = {
  acquire: () => boolean;
  release: () => void;
};

export function useSingleFlight(): SingleFlight {
  const held = useRef(false);

  return useMemo(
    () => ({
      acquire: () => {
        if (held.current) {
          return false;
        }
        held.current = true;
        return true;
      },
      release: () => {
        held.current = false;
      },
    }),
    []
  );
}
