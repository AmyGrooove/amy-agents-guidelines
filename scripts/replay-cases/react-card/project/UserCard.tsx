import { useQueryClient } from '@tanstack/react-query';
import { useGetUser } from './useGetUser';
import { useUserCard } from './useUserCard';

interface IUserCardProps {
  id: string;
  active: boolean;
  prefix?: string;
}

export function UserCard({ id, active, prefix }: IUserCardProps) {
  const client = useQueryClient();
  const { data } = useGetUser(id, { enabled: Boolean(id) });
  const label = useUserCard(prefix, data?.name);

  return (
    <section aria-current={active}>
      <span>{label}</span>
      <button onClick={() => client.invalidateQueries({ queryKey: ['profile', id] })}>
        Refresh
      </button>
    </section>
  );
}
