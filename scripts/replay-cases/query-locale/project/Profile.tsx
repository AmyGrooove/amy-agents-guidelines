import { useQueryClient } from '@tanstack/react-query';
import { profileKeys } from './profileKeys';
import { useProfile } from './useProfile';

export function Profile({ id, locale }: { id: string; locale: string }) {
  const { data } = useProfile(id, locale);
  const client = useQueryClient();
  return (
    <section>
      {data?.name}
      <button onClick={() => client.invalidateQueries({ queryKey: profileKeys.detail(id) })}>
        Refresh
      </button>
    </section>
  );
}
