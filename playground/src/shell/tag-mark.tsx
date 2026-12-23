import { useEffect, useRef } from 'react';

import { useReducedMotion } from 'procurement-frontend-essentials';

import { restingTags, tagPath, tagsAt } from './tag-mark-pose';

const FAVICON_SIZE = 64;
const FAVICON_MS = 100;

/** Paints the drawing into the tab's icon, several times a second. Returns a function that puts the icon back. */
function playInFavicon(svg: SVGSVGElement): () => void {
  const link = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = FAVICON_SIZE;
  const context = canvas.getContext('2d');
  if (!link || !context) return () => {};

  const original = { href: link.href, type: link.type };
  const image = new Image();
  let busy = false;
  let stopped = false;
  image.onload = () => {
    busy = false;
    if (stopped) return;
    context.clearRect(0, 0, FAVICON_SIZE, FAVICON_SIZE);
    context.drawImage(image, 0, 0, FAVICON_SIZE, FAVICON_SIZE);
    link.type = 'image/png';
    link.href = canvas.toDataURL('image/png');
  };
  image.onerror = () => {
    busy = false;
  };
  const timer = window.setInterval(() => {
    if (busy) return;
    busy = true;
    // An image has no stylesheet, so it is given the colours as they are on the page now.
    const copy = svg.cloneNode(true) as SVGSVGElement;
    const { color, fill } = getComputedStyle(svg);
    copy.setAttribute('style', `color: ${color}; fill: ${fill}`);
    const markup = new XMLSerializer().serializeToString(copy);
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  }, FAVICON_MS);

  return () => {
    stopped = true;
    window.clearInterval(timer);
    link.href = original.href;
    link.type = original.type;
  };
}

/**
 * The mark of the editor: our assistant with a pair of tags for eyes. They look about and blink, and stay still under reduced
 * motion. It is decorative, so the link around it carries the name.
 */
export function TagMark({
  favicon = false,
}: {
  /** Plays it in the tab's icon too. */ favicon?: boolean;
}) {
  const reduced = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const left = useRef<SVGPathElement>(null);
  const right = useRef<SVGPathElement>(null);

  useEffect(() => {
    const paint = (seconds: number) => {
      const pose = tagsAt(seconds);
      left.current?.setAttribute('d', tagPath(pose, 'left'));
      right.current?.setAttribute('d', tagPath(pose, 'right'));
    };
    paint(0);
    if (reduced) return;

    const start = performance.now();
    let frame = requestAnimationFrame(function next(now) {
      paint(Math.max(0, now - start) / 1000);
      frame = requestAnimationFrame(next);
    });
    const restore = favicon && svg.current ? playInFavicon(svg.current) : undefined;
    return () => {
      cancelAnimationFrame(frame);
      restore?.();
    };
  }, [reduced, favicon]);

  return (
    // The assistant's own two colours: the tile takes `fill` and the tags take `color`.
    <svg
      ref={svg}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width="64"
      height="64"
      aria-hidden="true"
      className="block size-8 fill-(--pfe-bg-accent) text-on-accent"
    >
      <rect x="4" y="4" width="56" height="56" rx="16" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path ref={left} d={tagPath(restingTags, 'left')} />
        <path ref={right} d={tagPath(restingTags, 'right')} />
      </g>
    </svg>
  );
}
