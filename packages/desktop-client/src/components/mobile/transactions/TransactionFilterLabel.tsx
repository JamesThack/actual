import { Text } from '@actual-app/components/text';
import type { RuleConditionEntity } from '@actual-app/core/types/models';

import { subfieldFromFilter } from '#components/filters/subfieldFromFilter';
import { Value } from '#components/rules/Value';
import { friendlyOp, mapField } from '#util/rule';

const RAW_VALUE_OPS = [
  'contains',
  'matches',
  'doesNotContain',
  'hasTags',
  'hasAnyTag',
];

type TransactionFilterLabelProps = {
  condition: RuleConditionEntity;
};

/** A one-line description of a filter, e.g. "Payee is Tesco". */
export function TransactionFilterLabel({
  condition,
}: TransactionFilterLabelProps) {
  if (condition.customName != null) {
    return condition.customName;
  }

  const field = subfieldFromFilter({
    field: condition.field,
    value: condition.value,
  });
  const { op } = condition;

  return (
    <>
      <Text style={{ fontWeight: 600 }}>
        {mapField(field, condition.options)}
      </Text>{' '}
      {friendlyOp(op, null)}{' '}
      {!['onbudget', 'offbudget'].includes(op.toLocaleLowerCase()) && (
        <Value
          value={condition.value}
          field={field}
          inline
          valueIsRaw={RAW_VALUE_OPS.includes(op)}
        />
      )}
    </>
  );
}
