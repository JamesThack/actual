import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { spacing } from '@actual-app/components/tokens';
import { View } from '@actual-app/components/view';
import { send } from '@actual-app/core/platform/client/connection';
import { FIELD_TYPES, parse, unparse } from '@actual-app/core/shared/rules';
import type { RuleConditionEntity } from '@actual-app/core/types/models';
import { v4 as uuidv4 } from 'uuid';

import { MobileSheet } from '#components/mobile/MobileSheet';
import { MobileSheetActions } from '#components/mobile/MobileSheetActions';
import { ConditionsList, FieldSelect } from '#components/rules/RuleEditor';
import { normalizeConditionRange } from '#components/util/betweenRange';
import type { Modal as ModalType } from '#modals/modalsSlice';

type TransactionFiltersModalProps = Extract<
  ModalType,
  { name: 'transaction-filters' }
>['options'];

// The condition shape the rule editor's condition list works with.
type EditableCondition = RuleConditionEntity & {
  inputKey: string;
  error?: string | null;
};

export function TransactionFiltersModal({
  conditions: initialConditions,
  conditionsOp: initialConditionsOp,
  onApply,
}: TransactionFiltersModalProps) {
  const { t } = useTranslation();

  // Conditions with a custom name (e.g. from report drill-downs) can't be
  // edited here; they are kept as they are.
  const fixedConditions = initialConditions.filter(c => c.customName != null);
  const editableConditions = initialConditions.filter(
    c => c.customName == null,
  );
  // With no filters yet, start with an empty one so there is one tap less to
  // add one. It is dropped on apply if it was never touched (edits replace
  // the condition object).
  const [starterCondition] = useState(() =>
    editableConditions.length === 0 ? newCondition() : null,
  );
  const [conditions, setConditions] = useState<EditableCondition[]>(() =>
    starterCondition
      ? [starterCondition]
      : editableConditions.map(c => ({
          ...normalizeConditionRange(parse(c)),
          inputKey: uuidv4(),
        })),
  );
  const [conditionsOp, setConditionsOp] = useState(initialConditionsOp);

  async function apply(close: () => void) {
    const toApply = conditions.filter(c => c !== starterCondition);
    const unparsed = toApply.map(
      c =>
        unparse({
          ...c,
          error: null,
          type: FIELD_TYPES.get(c.field),
        }) as RuleConditionEntity,
    );
    const { error } = await send('rule-validate', {
      conditions: unparsed,
      actions: [],
    });

    const conditionErrors = error?.conditionErrors;
    if (conditionErrors?.some(e => e != null)) {
      setConditions(
        conditions.map(c => {
          const index = toApply.indexOf(c);
          return {
            ...c,
            error: index === -1 ? null : (conditionErrors[index] ?? null),
          };
        }),
      );
      return;
    }

    onApply([...fixedConditions, ...unparsed], conditionsOp);
    close();
  }

  return (
    <MobileSheet name="transaction-filters" title={t('Filter transactions')}>
      {({ close }) => (
        <>
          <View
            style={{
              padding: `0 ${spacing.lg}px ${spacing.md}px`,
              gap: spacing.md,
            }}
          >
            {conditions.length > 1 && (
              <Text style={{ color: theme.pageText }}>
                <Trans>
                  Show transactions matching{' '}
                  <FieldSelect
                    data-testid="filters-op"
                    style={{ display: 'inline-flex' }}
                    fields={[
                      ['and', t('all')],
                      ['or', t('any')],
                    ]}
                    value={conditionsOp}
                    onChange={setConditionsOp}
                  />
                  {{ allOrAny: '' }} of these filters:
                </Trans>
              </Text>
            )}
            <ConditionsList
              conditionsOp={conditionsOp}
              conditions={conditions}
              editorStyle={{
                backgroundColor: theme.tableBackground,
                borderRadius: 6,
                padding: spacing.sm,
              }}
              isSchedule={false}
              onChangeConditions={setConditions}
            />
          </View>
          <MobileSheetActions
            onCancel={close}
            onConfirm={() => void apply(close)}
            confirmLabel={<Trans>Apply</Trans>}
          />
        </>
      )}
    </MobileSheet>
  );
}

function newCondition(): EditableCondition {
  return {
    field: 'payee',
    op: 'is',
    value: '',
    type: 'id',
    inputKey: uuidv4(),
  };
}
