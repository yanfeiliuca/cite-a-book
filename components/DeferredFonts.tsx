"use client";

import { useEffect } from "react";

export default function DeferredFonts({ urls }: { urls: string[] }) {
  useEffect(() => {
    // Keep optional typography off the initial navigation path, even on a cold cache.
    function loadFonts() {
      for (const href of urls) {
        if (Array.from(document.head.querySelectorAll('link')).some(link => link.href === href)) continue;
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
      }
    }
    if (document.readyState === 'complete') loadFonts();
    else window.addEventListener('load', loadFonts, { once: true });
    return () => window.removeEventListener('load', loadFonts);
  }, [urls]);
  return null;
}
