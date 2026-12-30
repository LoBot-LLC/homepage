"use client";

import { useApp } from "./Providers";

/** The first keyboard stop on every route. The target is focusable in layout.tsx. */
export function SkipLink() {
  const { t } = useApp();

  const focusTarget = () => {
    // Let the native fragment navigation happen first; SmoothScroll deliberately
    // leaves data-skip-link anchors alone so this remains a real skip link.
    requestAnimationFrame(() => {
      document.getElementById("main-content")?.focus({ preventScroll: true });
    });
  };

  return (
    <a href="#main-content" data-skip-link="true" className="skip-link" onClick={focusTarget}>
      {t.nav.skip}
    </a>
  );
}
