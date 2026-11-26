import type { ReactNode } from 'react';

import { Button } from '@actual-app/components/button';
import { SvgCheveronRight } from '@actual-app/components/icons/v1';
import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import { AutoTextSize } from 'auto-text-size';

import { PrivacyFilter } from '#components/PrivacyFilter';

import { ProgressBar } from './ProgressBar';

type BudgetSummaryCardProps = {
  label: string;
  amount: string;
  amountColor: string;
  progress?: number | null;
  footer?: ReactNode;
  onPress: () => void;
};

export function BudgetSummaryCard({
  label,
  amount,
  amountColor,
  progress,
  footer,
  onPress,
}: BudgetSummaryCardProps) {
  return (
    <Button
      variant="bare"
      onPress={onPress}
      style={{
        width: '100%',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        gap: 8,
        padding: '14px 16px',
        borderRadius: 16,
        backgroundColor: theme.tableBackground,
        border: `1px solid ${theme.tableBorder}`,
        textAlign: 'left',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 13, color: theme.tableTextSubdued }}>
          {label}
        </Text>
        <SvgCheveronRight
          style={{ flexShrink: 0, color: theme.tableTextSubdued }}
          width={14}
          height={14}
        />
      </View>
      <PrivacyFilter>
        <AutoTextSize
          key={amount}
          as={Text}
          minFontSizePx={14}
          maxFontSizePx={30}
          mode="oneline"
          style={{
            ...styles.tnum,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineHeight: 1.15,
            color: amountColor,
          }}
        >
          {amount}
        </AutoTextSize>
      </PrivacyFilter>
      {progress != null && <ProgressBar progress={progress} height={6} />}
      {footer && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: 12,
            color: theme.tableTextSubdued,
          }}
        >
          {footer}
        </View>
      )}
    </Button>
  );
}
