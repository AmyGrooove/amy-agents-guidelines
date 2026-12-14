import { useMemo } from 'react';

export function useUserCard(prefix?: string, name?: string) {
  return useMemo(() => prefix ? prefix + ' ' + (name ?? '') : name ?? '', [prefix, name]);
}
