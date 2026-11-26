import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';

import { send } from '@actual-app/core/platform/client/connection';
import type { Query } from '@actual-app/core/shared/query';
import type { RuleConditionEntity } from '@actual-app/core/types/models';
import { debounce } from 'es-toolkit/compat';

import { useFormat } from '#hooks/useFormat';
import * as queries from '#queries';

export type FilterConditionsOp = 'and' | 'or';

type UseMobileTransactionFiltersProps = {
  /** The unfiltered, unsearched query. Must be memoized. */
  rootQuery: Query;
  dateFormat: string;
};

type UseMobileTransactionFiltersResult = {
  /** Undefined while the filters are being turned into a query. */
  transactionsQuery: Query | undefined;
  isSearching: boolean;
  isFiltered: boolean;
  onSearch: (searchText: string) => void;
  filterConditions: RuleConditionEntity[];
  filterConditionsOp: FilterConditionsOp;
  setFilters: (
    conditions: RuleConditionEntity[],
    conditionsOp: FilterConditionsOp,
  ) => void;
};

/**
 * Builds the transactions query for a mobile transaction list from its root
 * query, the filters and the search text.
 *
 * Filters live in the navigation state (like report drill-downs), so they
 * survive opening a transaction and going back.
 */
export function useMobileTransactionFilters({
  rootQuery,
  dateFormat,
}: UseMobileTransactionFiltersProps): UseMobileTransactionFiltersResult {
  const location = useLocation();
  const [, setSearchParams] = useSearchParams();
  const currencySymbol = useFormat().currency.symbol;

  const filterConditions: RuleConditionEntity[] =
    location.state?.filterConditions ?? [];
  const filterConditionsOp: FilterConditionsOp =
    location.state?.filterConditionsOp === 'or' ? 'or' : 'and';
  const isFiltered = filterConditions.length > 0;

  const setFilters = (
    conditions: RuleConditionEntity[],
    conditionsOp: FilterConditionsOp,
  ) => {
    // Keep the URL (and its search) as is; only the state changes.
    setSearchParams(prev => prev, {
      replace: true,
      state: {
        ...location.state,
        filterConditions: conditions,
        filterConditionsOp: conditionsOp,
      },
    });
  };

  // Keyed on the serialized filters, not location.state: updating the URL
  // (e.g. the search param) gives location.state a new identity each time.
  const filtersKey = isFiltered
    ? JSON.stringify([filterConditionsOp, filterConditions])
    : '';
  const [filteredQuery, setFilteredQuery] = useState<{
    rootQuery: Query;
    filtersKey: string;
    query: Query;
  } | null>(null);

  useEffect(() => {
    if (filtersKey === '') {
      return;
    }
    let isStale = false;
    const [op, conditions]: [FilterConditionsOp, RuleConditionEntity[]] =
      JSON.parse(filtersKey);

    void send('make-filters-from-conditions', { conditions }).then(
      ({ filters }) => {
        if (!isStale) {
          setFilteredQuery({
            rootQuery,
            filtersKey,
            query: rootQuery.filter({
              [op === 'or' ? '$or' : '$and']: filters,
            }),
          });
        }
      },
    );

    return () => {
      isStale = true;
    };
  }, [rootQuery, filtersKey]);

  // Only use a filtered query built from the current root query and filters,
  // so stale results never show.
  const baseQuery = !isFiltered
    ? rootQuery
    : filteredQuery?.rootQuery === rootQuery &&
        filteredQuery.filtersKey === filtersKey
      ? filteredQuery.query
      : undefined;

  const [searchText, setSearchText] = useState('');
  const debouncedSetSearchText = useMemo(
    () => debounce((text: string) => setSearchText(text), 150),
    [],
  );
  useEffect(
    () => () => debouncedSetSearchText.cancel(),
    [debouncedSetSearchText],
  );

  const transactionsQuery = useMemo(
    () =>
      baseQuery && searchText !== ''
        ? queries.transactionsSearch(
            baseQuery,
            searchText,
            dateFormat,
            currencySymbol,
          )
        : baseQuery,
    [baseQuery, searchText, dateFormat, currencySymbol],
  );

  return {
    transactionsQuery,
    isSearching: searchText !== '',
    isFiltered,
    onSearch: debouncedSetSearchText,
    filterConditions,
    filterConditionsOp,
    setFilters,
  };
}
