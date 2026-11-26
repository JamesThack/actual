import { Button } from '@actual-app/components/button';
import {
  SvgCloud,
  SvgCloudCheck,
  SvgCloudWarning,
} from '@actual-app/components/icons/v1';
import { SvgCloudUnknown } from '@actual-app/components/icons/v2';

import { AnimatedRefresh } from '#components/AnimatedRefresh';
import { useServerStatus, useServerStatusText } from '#hooks/useServerStatus';
import type { ServerStatus } from '#hooks/useServerStatus';
import { pushModal } from '#modals/modalsSlice';
import { useDispatch } from '#redux';

const ICONS = {
  online: SvgCloudCheck,
  offline: SvgCloudWarning,
  error: SvgCloudWarning,
  'no-server': SvgCloudUnknown,
  local: SvgCloud,
  disabled: SvgCloud,
} satisfies Record<ServerStatus, unknown>;

/** Shows the sync server status in a mobile page header. */
export function MobileServerStatusButton() {
  const dispatch = useDispatch();
  const { status, isSyncing } = useServerStatus();
  const { title } = useServerStatusText(status);

  const Icon = ICONS[status];

  return (
    <Button
      variant="bare"
      aria-label={title}
      style={{ margin: 10 }}
      onPress={() =>
        dispatch(
          pushModal({ modal: { name: 'server-status', options: { status } } }),
        )
      }
    >
      {isSyncing ? (
        <AnimatedRefresh width={18} height={18} animating />
      ) : (
        <Icon width={20} height={20} />
      )}
    </Button>
  );
}
