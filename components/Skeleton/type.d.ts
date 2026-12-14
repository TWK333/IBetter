import type { HTMLAttributes } from 'react';

export type SkeletonShape = 'bar' | 'circle' | 'rect';

export interface SkeletonOwnProps {
  shape?: SkeletonShape;
  /** Override width/height via style or rely on Tailwind className. */
  width?: number | string;
  height?: number | string;
}

export type SkeletonProps = SkeletonOwnProps & HTMLAttributes<HTMLSpanElement>;
