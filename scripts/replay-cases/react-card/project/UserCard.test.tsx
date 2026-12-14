import { expect, test } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useUserCard } from './useUserCard';

test('formats display name', () => {
  const { result } = renderHook(() => useUserCard('Dr', 'Lee'));
  expect(result.current).toBe('Dr Lee');
});
