// Unit tests for the scroll-reveal wrapper (src/components/Reveal.js).
//
// The component is written with React.createElement (no JSX) so it
// can be imported by the plain `node --test` runner, which has no
// JSX transform. Rendering is checked with renderToStaticMarkup:
// effects do not run there, so the server render must show the
// content fully visible — the no-JavaScript safety rule. The
// observer itself is tested through the exported observeOnce()
// helper with a mocked IntersectionObserver.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Reveal, { observeOnce } from "../src/components/Reveal.js";

/**
 * Install a mock IntersectionObserver that captures instances so
 * tests can drive the callback by hand.
 * @returns {{ instances: Array<object>, restore: () => void }}
 */
function installMockObserver() {
  const instances = [];
  const RealObserver = globalThis.IntersectionObserver;
  globalThis.IntersectionObserver = class MockObserver {
    constructor(callback) {
      this.callback = callback;
      this.observed = [];
      this.disconnected = false;
      instances.push(this);
    }

    observe(element) {
      this.observed.push(element);
    }

    disconnect() {
      this.disconnected = true;
    }

    unobserve() {}
  };
  return {
    instances,
    restore() {
      if (RealObserver === undefined) {
        delete globalThis.IntersectionObserver;
      } else {
        globalThis.IntersectionObserver = RealObserver;
      }
    },
  };
}

test("Reveal: renders children fully visible without JavaScript", () => {
  const html = renderToStaticMarkup(
    createElement(Reveal, null, "Hello below the fold"),
  );
  assert.ok(html.includes("Hello below the fold"));
  // No hidden state before JavaScript mounts: the server render
  // must not hide content. Hiding is gated on the `js-reveal`
  // class on <html> (added by the ref callback in the browser),
  // so the markup itself carries no hiding classes and no
  // `reveal-visible` yet.
  assert.ok(html.includes("reveal"));
  assert.equal(html.includes("reveal-visible"), false);
  assert.equal(html.includes("opacity-0"), false);
  assert.equal(html.includes("translate-y-4"), false);
});

test("Reveal: passes a stagger delay through as a transition delay", () => {
  const html = renderToStaticMarkup(
    createElement(Reveal, { delay: 140 }, "Staggered card"),
  );
  assert.ok(html.includes("transition-delay:140ms"));
});

test("observeOnce: calls back once on first intersection, then stops", () => {
  const { instances, restore } = installMockObserver();
  try {
    const element = {};
    let calls = 0;
    observeOnce(element, () => {
      calls += 1;
    });
    assert.equal(instances.length, 1);
    assert.deepEqual(instances[0].observed, [element]);

    // Not intersecting yet: nothing happens.
    instances[0].callback([{ isIntersecting: false }]);
    assert.equal(calls, 0);

    // First intersection: revealed once, observer disconnected.
    instances[0].callback([{ isIntersecting: true }]);
    assert.equal(calls, 1);
    assert.equal(instances[0].disconnected, true);

    // A later intersection must not reveal again.
    instances[0].callback([{ isIntersecting: true }]);
    assert.equal(calls, 1);
  } finally {
    restore();
  }
});

test("observeOnce: cleanup disconnects without revealing", () => {
  const { instances, restore } = installMockObserver();
  try {
    let calls = 0;
    const cleanup = observeOnce({}, () => {
      calls += 1;
    });
    cleanup();
    assert.equal(instances[0].disconnected, true);
    assert.equal(calls, 0);
  } finally {
    restore();
  }
});

test("observeOnce: without IntersectionObserver, reveals immediately", () => {
  const RealObserver = globalThis.IntersectionObserver;
  delete globalThis.IntersectionObserver;
  try {
    let calls = 0;
    const cleanup = observeOnce({}, () => {
      calls += 1;
    });
    assert.equal(calls, 1);
    assert.equal(typeof cleanup, "function");
  } finally {
    if (RealObserver !== undefined) {
      globalThis.IntersectionObserver = RealObserver;
    }
  }
});
