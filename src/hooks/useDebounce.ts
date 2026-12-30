import { useEffect, useMemo, useRef, useState, type DependencyList } from 'react';

export interface UseDebouncedValueOptions {
  /**
   * When true and the value is an empty string, returns '' immediately
   * so clearing a search input updates results with zero lag.
   */
  immediateEmpty?: boolean;
}

/**
 * Returns a debounced copy of `value` that only updates after `delayMs`
 * of inactivity.
 */
export function useDebouncedValue<T>(
  value: T,
  delayMs = 200,
  options?: UseDebouncedValueOptions
): T {
  const immediateEmpty = options?.immediateEmpty ?? false;
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  const isImmediateEmpty =
    immediateEmpty && typeof value === 'string' && value.length === 0;

  useEffect(() => {
    if (isImmediateEmpty || delayMs <= 0) {
      setDebouncedValue(value);
      return;
    }

    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs, isImmediateEmpty]);

  return isImmediateEmpty ? value : debouncedValue;
}

export interface UseDebouncedEffectOptions {
  /**
   * When false, cancels any pending execution and skips scheduling.
   * Defaults to true.
   */
  enabled?: boolean;
  /**
   * When true, flushes any pending scheduled effect on pagehide,
   * beforeunload, and component unmount so edits are not lost.
   */
  flushOnUnload?: boolean;
  /**
   * When true, skips scheduling on the initial mount.
   */
  skipInitial?: boolean;
}

/**
 * Runs `effect` after `delayMs` whenever `deps` change.
 */
export function useDebouncedEffect(
  effect: () => void,
  deps: DependencyList,
  delayMs: number,
  options?: UseDebouncedEffectOptions
): void {
  const enabled = options?.enabled ?? true;
  const flushOnUnload = options?.flushOnUnload ?? false;
  const skipInitial = options?.skipInitial ?? false;

  const effectRef = useRef(effect);
  effectRef.current = effect;

  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const timerRef = useRef<number | null>(null);
  const pendingRef = useRef(false);
  const hasMountedRef = useRef(false);

  const clearPendingTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const flush = () => {
    if (!pendingRef.current || !enabledRef.current) return;
    clearPendingTimer();
    pendingRef.current = false;
    effectRef.current();
  };

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (skipInitial) return;
    }

    clearPendingTimer();

    if (!enabled) {
      pendingRef.current = false;
      return;
    }

    if (delayMs <= 0) {
      pendingRef.current = false;
      effectRef.current();
      return;
    }

    pendingRef.current = true;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      pendingRef.current = false;
      effectRef.current();
    }, delayMs);

    return () => {
      clearPendingTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, delayMs, enabled, skipInitial]);

  useEffect(() => {
    if (!flushOnUnload) {
      return () => {
        clearPendingTimer();
        pendingRef.current = false;
      };
    }

    const handleUnload = () => {
      flush();
    };

    window.addEventListener('pagehide', handleUnload);
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      window.removeEventListener('pagehide', handleUnload);
      window.removeEventListener('beforeunload', handleUnload);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flushOnUnload]);
}

export type DebouncedFunction<T extends (...args: never[]) => void> = ((
  ...args: Parameters<T>
) => void) & {
  cancel: () => void;
  flush: () => void;
};

/**
 * Returns a stable debounced callback with `.cancel()` and `.flush()` helpers.
 */
export function useDebouncedCallback<T extends (...args: never[]) => void>(
  fn: T,
  delayMs: number
): DebouncedFunction<T> {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const timerRef = useRef<number | null>(null);
  const pendingArgsRef = useRef<Parameters<T> | null>(null);

  const debounced = useMemo<DebouncedFunction<T>>(() => {
    const cancel = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      pendingArgsRef.current = null;
    };

    const flush = () => {
      if (pendingArgsRef.current === null) return;
      const args = pendingArgsRef.current;
      cancel();
      (fnRef.current as (...a: Parameters<T>) => void)(...args);
    };

    const invoke = ((...args: Parameters<T>) => {
      if (delayMs <= 0) {
        cancel();
        (fnRef.current as (...a: Parameters<T>) => void)(...args);
        return;
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      pendingArgsRef.current = args;
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        const latestArgs = pendingArgsRef.current;
        pendingArgsRef.current = null;
        if (latestArgs !== null) {
          (fnRef.current as (...a: Parameters<T>) => void)(...latestArgs);
        }
      }, delayMs);
    }) as DebouncedFunction<T>;

    invoke.cancel = cancel;
    invoke.flush = flush;
    return invoke;
  }, [delayMs]);

  useEffect(() => {
    return () => {
      debounced.cancel();
    };
  }, [debounced]);

  return debounced;
}
