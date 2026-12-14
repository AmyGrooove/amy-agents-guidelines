import { useQuery } from '@tanstack/react-query';

export function useGetUser(id: string, options: { enabled: boolean }) {
  return useQuery({
    queryKey: ['profile', id],
    queryFn: async ({ signal }): Promise<{ name: string }> => {
      const response = await fetch('/users/' + encodeURIComponent(id), { signal });
      if (!response.ok) throw new Error('Profile unavailable');
      return response.json();
    },
    enabled: options.enabled,
  });
}
