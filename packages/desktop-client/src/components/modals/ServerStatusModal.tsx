import { useTranslation } from 'react-i18next';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { spacing } from '@actual-app/components/tokens';
import { View } from '@actual-app/components/view';

import { sync } from '#app/appSlice';
import { closeBudget } from '#budgetfiles/budgetfilesSlice';
import { MobileSheet } from '#components/mobile/MobileSheet';
import { MobileSheetRow } from '#components/mobile/MobileSheetRow';
import { useServerURL } from '#components/ServerContext';
import { useNavigate } from '#hooks/useNavigate';
import { useServerStatusText } from '#hooks/useServerStatus';
import type { Modal as ModalType } from '#modals/modalsSlice';
import { useDispatch } from '#redux';

type ServerStatusModalProps = Extract<
  ModalType,
  { name: 'server-status' }
>['options'];

export function ServerStatusModal({ status }: ServerStatusModalProps) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const serverURL = useServerURL();
  const { title, description } = useServerStatusText(status);

  return (
    <MobileSheet name="server-status" title={title}>
      {({ close }) => (
        <>
          <View
            style={{
              padding: `0 ${spacing.lg}px ${spacing.md}px`,
              gap: spacing.xs,
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <Text style={{ color: theme.pageText }}>{description}</Text>
            {serverURL && (
              <Text
                style={{
                  ...styles.smallText,
                  color: theme.pageTextLight,
                  overflowWrap: 'anywhere',
                }}
              >
                {serverURL}
              </Text>
            )}
          </View>
          {serverURL && (
            <MobileSheetRow
              label={t('Sync now')}
              onPress={() => {
                close();
                void dispatch(sync());
              }}
            />
          )}
          <MobileSheetRow
            label={
              serverURL ? t('Change server URL') : t('Start using a server')
            }
            onPress={async () => {
              close();
              await dispatch(closeBudget());
              void navigate('/config-server');
            }}
          />
        </>
      )}
    </MobileSheet>
  );
}
