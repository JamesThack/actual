import { useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { SvgFilter } from '@actual-app/components/icons/v1';
import { styles } from '@actual-app/components/styles';
import { theme } from '@actual-app/components/theme';

type TransactionFilterButtonProps = {
  filterCount: number;
  onPress: () => void;
};

export function TransactionFilterButton({
  filterCount,
  onPress,
}: TransactionFilterButtonProps) {
  const { t } = useTranslation();
  const isActive = filterCount > 0;

  return (
    <Button
      variant="bare"
      aria-label={
        isActive
          ? t('Filters ({{count}} applied)', { count: filterCount })
          : t('Filter')
      }
      onPress={onPress}
      style={{
        flexShrink: 0,
        width: styles.mobileMinHeight,
        height: styles.mobileMinHeight,
        borderRadius: 12,
        border: `1px solid ${isActive ? theme.pillBorderSelected : theme.tableBorder}`,
        backgroundColor: isActive
          ? theme.pillBackgroundSelected
          : theme.tableBackground,
        color: isActive ? theme.pillTextSelected : theme.pageTextLight,
      }}
    >
      <SvgFilter width={16} height={16} />
    </Button>
  );
}
