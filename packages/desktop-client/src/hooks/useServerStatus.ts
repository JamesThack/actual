import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useServerURL } from '#components/ServerContext';
import { useDispatch, useSelector } from '#redux';
import { getUserData } from '#users/usersSlice';

import { useSyncStatus } from './useSyncStatus';

export type ServerStatus =
  | 'no-server'
  | 'offline'
  | 'error'
  | 'local'
  | 'disabled'
  | 'online';

/**
 * The connection state to the sync server, for showing where the desktop
 * titlebar isn't available (e.g. on mobile).
 */
export function useServerStatus(): {
  status: ServerStatus;
  isSyncing: boolean;
} {
  const dispatch = useDispatch();
  const serverURL = useServerURL();
  const userData = useSelector(state => state.user.data);
  // Give the layout some time to apply the starting animation so it always
  // finishes correctly, even if the sync is almost instant.
  const { isSyncing, syncState } = useSyncStatus({ syncingEndDelayMs: 200 });

  // Sync events only report the state once a sync has run; the user data
  // tells straight away whether the server can be reached.
  useEffect(() => {
    if (serverURL) {
      void dispatch(getUserData());
    }
  }, [dispatch, serverURL]);

  return { status: getStatus(), isSyncing };

  function getStatus(): ServerStatus {
    if (!serverURL) {
      return 'no-server';
    }
    if (syncState != null) {
      return syncState;
    }
    return userData?.offline ? 'offline' : 'online';
  }
}

/** A short title and a one-sentence explanation of a server status. */
export function useServerStatusText(status: ServerStatus): {
  title: string;
  description: string;
} {
  const { t } = useTranslation();

  switch (status) {
    case 'no-server':
      return {
        title: t('No server'),
        description: t(
          'A server syncs your budget across devices and keeps a backup of your data.',
        ),
      };
    case 'offline':
      return {
        title: t('Server offline'),
        description: t(
          "Can't reach your server right now. Changes are saved on this device and will sync once it's reachable again.",
        ),
      };
    case 'error':
      return {
        title: t('Sync error'),
        description: t(
          'Something went wrong while syncing. Your changes are saved on this device.',
        ),
      };
    case 'local':
      return {
        title: t('Not synced'),
        description: t(
          'This budget file is only on this device and not connected to your server.',
        ),
      };
    case 'disabled':
      return {
        title: t('Syncing disabled'),
        description: t('Syncing is turned off for this budget file.'),
      };
    case 'online':
    default:
      return {
        title: t('Server online'),
        description: t('Connected to your server — your budget is syncing.'),
      };
  }
}
