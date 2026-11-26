import { useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { SvgClose } from '@actual-app/components/icons/v1';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { spacing } from '@actual-app/components/tokens';
import { View } from '@actual-app/components/view';
import type { RuleConditionEntity } from '@actual-app/core/types/models';

import { TransactionFilterLabel } from './TransactionFilterLabel';

type TransactionFilterChipsProps = {
  conditions: RuleConditionEntity[];
  onEdit: () => void;
  onRemove: (condition: RuleConditionEntity) => void;
};

export function TransactionFilterChips({
  conditions,
  onEdit,
  onRemove,
}: TransactionFilterChipsProps) {
  const { t } = useTranslation();

  if (conditions.length === 0) {
    return null;
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        padding: '0 10px 10px',
        backgroundColor: theme.mobilePageBackground,
      }}
    >
      {conditions.map((condition, index) => (
        <View
          key={index}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            maxWidth: '100%',
            borderRadius: 15,
            border: `1px solid ${theme.pillBorderSelected}`,
            backgroundColor: theme.pillBackgroundSelected,
            color: theme.pillTextSelected,
          }}
        >
          <Button
            variant="bare"
            onPress={onEdit}
            isDisabled={condition.customName != null}
            style={{
              minWidth: 0,
              padding: '4px 4px 4px 10px',
              justifyContent: 'flex-start',
            }}
          >
            <Text
              size="small"
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              <TransactionFilterLabel condition={condition} />
            </Text>
          </Button>
          <Button
            variant="bare"
            aria-label={t('Remove filter')}
            onPress={() => onRemove(condition)}
            style={{ flexShrink: 0, padding: '4px 8px 4px 4px' }}
          >
            <SvgClose width={8} height={8} />
          </Button>
        </View>
      ))}
    </View>
  );
}
