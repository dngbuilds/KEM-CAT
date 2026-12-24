import { createElement, memo } from 'react';
import type { ArtProps } from './Art';

export const Art = memo(function Art({ body, vb, w, h, slice }: ArtProps) {
  if (!body) return null;
  return createElement('div', {
    'aria-hidden': true,
    style: { width: w, height: h, flex: 'none', pointerEvents: 'none' },
    dangerouslySetInnerHTML: {
      __html: `<svg width="${w}" height="${h}" viewBox="${vb}" fill="none" style="display:block" preserveAspectRatio="xMidYMid ${slice ? 'slice' : 'meet'}">${body}</svg>`,
    },
  });
});
