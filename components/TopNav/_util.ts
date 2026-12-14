import type { TopNavItem } from './type';

export const isTopNavItemActive = (item: TopNavItem, pathname: string): boolean => {
  if (item.match) {
    return item.match(pathname);
  }
  return pathname === item.href;
};
