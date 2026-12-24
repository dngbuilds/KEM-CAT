import { memo } from 'react';
import { SvgXml } from 'react-native-svg';

export type ArtProps = { body: string; vb: string; w: number; h: number; slice?: boolean };
/** Vẽ một mảnh SVG. */
export const Art = memo(function Art({ body, vb, w, h, slice }: ArtProps) {
  if (!body) return null;
  return (
    <SvgXml width={w} height={h} pointerEvents="none"
      xml={`<svg viewBox="${vb}" fill="none" preserveAspectRatio="xMidYMid ${slice ? 'slice' : 'meet'}">${body}</svg>`} />
  );
});
