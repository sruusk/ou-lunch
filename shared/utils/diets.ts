/**
 * Diet filter matching. A dish matches when every enabled filter is present
 * in the dish's diet codes. Extracted from the component so it can be tested.
 */
import type { FilterConfig } from '~~/shared/types/types';

const dietRules: [RegExp, keyof FilterConfig['filters']][] = [
  [/(^G$)|(Gluten free)/i, 'glutenFree'],
  [/(^L$)|(Lactose free)|(Low lactose)/i, 'lactoseFree'],
  [/(^VEG$)|(Vegan)/i, 'vegan'],
  [/(^M$)|(Milk free)/i, 'milkFree'],
  [/^Mu$/i, 'eggFree'],
  [/\*/i, 'recommended'],
];

export const itemMatchesDiets = (diets: string | undefined, filters: FilterConfig['filters']): boolean => {
  const codes = diets?.split(', ').map(i => i.trim());
  if (!codes?.length) return false;

  return dietRules.every(([regex, key]) => {
    if (!filters[key]) return true;
    return codes.some(code => regex.test(code));
  });
};
