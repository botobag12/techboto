"use client";

import { createElement, useCallback, useState } from "react";

// Written with React.createElement (no JSX) on purpose: the test
// runner is plain `node --test` with no JSX transform, so a JSX
// component could not be imported by its unit test (see
// tests/reveal.test.js) — the same constraint as
// src/components/PageBanner.js.

/**
 * Observe an element once and call back the first time it enters
 * the viewport, then stop observing (reveal-once). Pure apart from
 * the observer itself, so it is unit-tested without a DOM
 * (tests/reveal.test.js). When IntersectionObserver is unavailable
 * (old browsers, non-DOM environments), the callback runs
 * immediately — content is never left hidden.
 * @param {Element} element The element to watch.
 * @param {() => void} onReveal Called once, on first intersection.
 * @returns {() => void} Cleanup: stop observing.
 */
export function observeOnce(element, onReveal) {
  if (typeof IntersectionObserver === "undefined") {
    onReveal();
    return () => {};
  }
  let revealed = false;
  const observer = new IntersectionObserver((entries) => {
    if (revealed) return;
    if (entries.some((entry) => entry.isIntersecting)) {
      revealed = true;
      onReveal();
      observer.disconnect();
    }
  });
  observer.observe(element);
  return () => observer.disconnect();
}

/**
 * Reveal — scroll-reveal wrapper for below-the-fold content.
 * Children fade in and rise slightly (opacity 0 → 1, translateY
 * 16px → 0, ~550ms ease) the first time they scroll into view,
 * then stay visible. Transform and opacity only, so the animation
 * never shifts layout.
 *
 * Safety: the hidden state lives in CSS, gated on the `js-reveal`
 * class on <html> (see src/app/globals.css) — the class is added
 * by the ref callback when the first Reveal mounts in the browser.
 * Before that — server render, no JavaScript — the class never
 * appears and the content renders fully visible. There is no
 * setState in an effect here on purpose: the reveal is driven by
 * the observer callback, and the mount flag is a plain DOM class.
 * `prefers-reduced-motion` shows everything immediately with no
 * animation. Never wrap the hero, page banners, headers, or
 * anything above the fold — and never the compatibility showcase
 * panel or modal, which appear on click and must stay instant.
 * @param {object} props
 * @param {import("react").ReactNode} props.children Content to reveal.
 * @param {number} [props.delay] Transition delay in milliseconds —
 *   stagger grids of cards by passing index * 70 (capped at 350).
 * @param {string} [props.className] Extra classes for the wrapper
 *   (e.g. "h-full" so a card in a grid stretches).
 * @returns {import("react").ReactElement}
 */
export default function Reveal({ children, delay = 0, className = "" }) {
  const [visible, setVisible] = useState(false);

  // Runs at commit time (not render, not an effect): mark the page
  // as reveal-enabled and start watching this element. React 19
  // calls the cleanup returned here when the element unmounts.
  // The null call on unmount is ignored — the cleanup from the
  // mount call is what disconnects the observer.
  const setRef = useCallback((element) => {
    if (!element) return undefined;
    document.documentElement.classList.add("js-reveal");
    return observeOnce(element, () => setVisible(true));
  }, []);

  const classes = [
    "reveal",
    visible ? "reveal-visible" : "",
    "transition-[opacity,transform] duration-[550ms] ease-out",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const style = delay > 0 ? { transitionDelay: `${delay}ms` } : undefined;

  return createElement(
    "div",
    { ref: setRef, className: classes, style },
    children,
  );
}
