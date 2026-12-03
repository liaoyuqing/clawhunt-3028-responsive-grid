import type { CSSProperties, ReactNode } from 'react';
import { buildSpanVars, type SpanMap } from '../lib/span';

export interface GridProps {
  children: ReactNode;
  /** When true (default) the 12-track grid collapses to 4/6/12/12 tracks. */
  collapse?: boolean;
  className?: string;
  testId?: string;
}

export interface GridItemProps {
  children: ReactNode;
  span?: SpanMap;
  className?: string;
}

export function Grid(props: GridProps) {
  const collapse = props.collapse === undefined ? true : props.collapse;
  const classes = ['grid', props.className].filter(Boolean).join(' ');
  return (
    <div className={classes} data-collapse={collapse ? 'on' : 'off'} data-testid={props.testId}>
      {props.children}
    </div>
  );
}

export function GridItem(props: GridItemProps) {
  const classes = ['grid-item', props.className].filter(Boolean).join(' ');
  return (
    <div className={classes} style={buildSpanVars(props.span) as CSSProperties}>
      {props.children}
    </div>
  );
}
