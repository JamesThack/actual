import { useEffect, useEffectEvent } from 'react';

// Not in TypeScript's DOM lib yet. Chrome 120+ (incl. Android) supports it.
type CloseWatcherInstance = {
  onclose: (() => void) | null;
  destroy: () => void;
};
type CloseWatcherConstructor = new () => CloseWatcherInstance;

/**
 * Calls `onClose` on the platform's "close request" (the Android back
 * button/gesture, or Esc) while `isActive`, instead of letting it navigate
 * back. This is what makes back dismiss a sheet like in a native app.
 *
 * Pass a changing `key` (e.g. the modal stack depth) to re-arm a fresh
 * watcher after each close, so every back press handles one layer.
 *
 * Without CloseWatcher support this does nothing and back behaves as before.
 */
export function useCloseWatcher(
  isActive: boolean,
  onClose: () => void,
  key?: unknown,
) {
  const handleClose = useEffectEvent(onClose);

  useEffect(() => {
    const CloseWatcher = (
      window as Window & { CloseWatcher?: CloseWatcherConstructor }
    ).CloseWatcher;
    if (!isActive || !CloseWatcher) {
      return;
    }

    const watcher = new CloseWatcher();
    watcher.onclose = () => handleClose();
    return () => {
      watcher.onclose = null;
      watcher.destroy();
    };
    // `key` is deliberate: changing it re-arms a fresh watcher.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [isActive, key]);
}
