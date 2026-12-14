import type { ReactNode } from 'react';

export const metadata = {
  title: 'New invoice',
};

interface GeneratorLayoutProps {
  children: ReactNode;
}

const GeneratorLayout = ({ children }: GeneratorLayoutProps): JSX.Element => {
  return <div className="ibi-generator-shell">{children}</div>;
};

export default GeneratorLayout;
