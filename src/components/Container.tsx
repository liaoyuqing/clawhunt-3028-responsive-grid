import type { ReactNode } from 'react';

export interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'header' | 'main' | 'section' | 'footer';
  testId?: string;
}

export function Container(props: ContainerProps) {
  const Tag = props.as ?? 'div';
  const classes = ['container', props.className].filter(Boolean).join(' ');
  return (
    <Tag className={classes} data-testid={props.testId}>
      {props.children}
    </Tag>
  );
}
