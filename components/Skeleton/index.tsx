'use client';

import { forwardRef } from 'react';

import { cn } from '@/lib/cn';

import type { SkeletonProps, SkeletonShape } from './type';

const SHAPE_CLASS: Readonly<Record<SkeletonShape, string>> = {
  bar: 'h-3 w-full rounded-full',
  circle: 'h-10 w-10 rounded-full',
  rect: 'h-20 w-full rounded-2xl',
};

const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>((props, ref) => {
  const { shape = 'bar', width, height, className, style, ...rest } = props;

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        'ibi-skeleton block animate-ibi-shimmer bg-[length:200%_100%]',
        'bg-[linear-gradient(90deg,#eef2ff_0%,#e0e7ff_30%,#eef2ff_60%)]',
        SHAPE_CLASS[shape],
        className,
      )}
      style={{ width, height, ...style }}
      {...rest}
    />
  );
});

Skeleton.displayName = 'Skeleton';

export default Skeleton;
