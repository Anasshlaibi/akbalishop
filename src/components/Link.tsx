import React from 'react';

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> { to: string }

// A real link for search engines, new tabs and keyboards. A plain click stays inside the app.
export const Link: React.FC<LinkProps> = ({ to, onClick, ...rest }) => (
  <a
    href={to}
    {...rest}
    onClick={e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onClick?.(e);
    }}
  />
);
