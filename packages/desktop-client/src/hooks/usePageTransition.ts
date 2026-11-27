import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useLocation, useNavigationType } from 'react-router';

import { useResponsive } from '@actual-app/components/hooks/useResponsive';

// Top-level destinations reached from the bottom nav. Moving between them is
// a tab switch, not a drill-down, so it fades instead of sliding.
const TAB_ROOTS = new Set([
  '/budget',
  '/accounts',
  '/reports',
  '/schedules',
  '/settings',
]);

const SLIDE_DISTANCE = 28;

/**
 * Animates the page in when the route changes on narrow screens, so moving
 * between pages feels like an app rather than an instant website swap.
 * Drilling in slides from the right, going back slides from the left, and
 * switching tabs cross-fades. Only the pathname counts: search, hash and
 * state changes (filters, the modal back entry) don't animate.
 */
export function usePageTransition(ref: RefObject<HTMLElement | null>) {
  const { isNarrowWidth } = useResponsive();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPathname = useRef(pathname);
  const runningAnimation = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const from = previousPathname.current;
    previousPathname.current = pathname;

    const element = ref.current;
    if (
      !isNarrowWidth ||
      !element ||
      from === pathname ||
      navigationType === 'REPLACE' ||
      typeof element.animate !== 'function' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    // Not cancelled in an effect cleanup: StrictMode would kill it instantly.
    runningAnimation.current?.cancel();

    const isTabSwitch = TAB_ROOTS.has(from) && TAB_ROOTS.has(pathname);
    const offset = navigationType === 'POP' ? -SLIDE_DISTANCE : SLIDE_DISTANCE;

    runningAnimation.current = isTabSwitch
      ? element.animate([{ opacity: 0.4 }, { opacity: 1 }], {
          duration: 160,
          easing: 'ease-out',
        })
      : element.animate(
          [
            { opacity: 0, transform: `translateX(${offset}px)` },
            { opacity: 1, transform: 'translateX(0)' },
          ],
          { duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
        );
  }, [ref, isNarrowWidth, pathname, navigationType]);
}
