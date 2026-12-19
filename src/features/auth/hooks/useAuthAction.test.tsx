import { act, renderHook } from '@testing-library/react-native';

import type { Result } from '../types';
import { useAuthAction } from './useAuthAction';
import { useSingleFlight } from './useSingleFlight';

const ok: Result<string> = { ok: true, value: 'done' };

function deferred() {
  let resolve!: (value: Result<string>) => void;
  const promise = new Promise<Result<string>>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

describe('useAuthAction', () => {
  it('ignores a second call while the first is still running', async () => {
    const pending = deferred();
    const action = jest.fn(() => pending.promise);
    const onSuccess = jest.fn();
    const { result } = await renderHook(() => useAuthAction(action, onSuccess));

    await act(async () => {
      void result.current.run();
      void result.current.run();
    });

    expect(action).toHaveBeenCalledTimes(1);
    expect(result.current.pending).toBe(true);

    await act(async () => {
      pending.resolve(ok);
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('accepts a new call after the first finishes', async () => {
    const action = jest.fn(async () => ok);
    const { result } = await renderHook(() => useAuthAction(action, jest.fn()));

    await act(async () => {
      await result.current.run();
    });
    await act(async () => {
      await result.current.run();
    });

    expect(action).toHaveBeenCalledTimes(2);
  });

  it('shares a lock across actions when one is passed in', async () => {
    const pending = deferred();
    const slow = jest.fn(() => pending.promise);
    const fast = jest.fn(async () => ok);
    const { result } = await renderHook(() => {
      const lock = useSingleFlight();
      const a = useAuthAction(slow, jest.fn(), lock);
      const b = useAuthAction(fast, jest.fn(), lock);
      return { a, b };
    });

    await act(async () => {
      void result.current.a.run();
    });
    await act(async () => {
      await result.current.b.run();
    });

    expect(fast).not.toHaveBeenCalled();

    await act(async () => {
      pending.resolve(ok);
    });
  });

  it('reports the error message and frees the lock', async () => {
    const action = jest.fn(async (): Promise<Result<string>> => ({
      ok: false,
      error: { code: 'invalid-credentials', message: 'Nope.' },
    }));
    const { result } = await renderHook(() => useAuthAction(action, jest.fn()));

    await act(async () => {
      await result.current.run();
    });

    expect(result.current.error).toBe('Nope.');
    expect(result.current.pending).toBe(false);

    await act(async () => {
      await result.current.run();
    });
    expect(action).toHaveBeenCalledTimes(2);
  });
});
