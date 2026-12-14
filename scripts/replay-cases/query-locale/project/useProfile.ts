import { useQuery } from '@tanstack/react-query';
import { profileKeys } from './profileKeys';

export function useProfile(id: string, locale: string) {
  return useQuery({
    queryKey: profileKeys.detail(id),
    queryFn: async ({ signal }): Promise<{ name: string }> => {
      const result = await fetch('/profiles/' + encodeURIComponent(id), {
        signal,
        headers: { 'Accept-Language': locale },
      });
      if (!result.ok) throw new Error('Profile unavailable');
      return result.json();
    },
  });
}
