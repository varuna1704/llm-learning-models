import React from 'react';
import { navigate, toPath, type Route } from '../router';

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: Route;
}

/** A real link: works with Tab, "open in new tab" and search engines, without reloading the page. */
export const Link: React.FC<LinkProps> = ({ to, onClick, children, ...rest }) => (
  <a
    {...rest}
    href={toPath(to)}
    onClick={e => {
      onClick?.(e);
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(to);
    }}
  >
    {children}
  </a>
);
