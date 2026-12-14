import { useWindowWidth } from './useWindowWidth';

export function Header() {
  return <header data-compact={useWindowWidth() < 720} />;
}

export function Sidebar() {
  return <aside hidden={useWindowWidth() < 960} />;
}
