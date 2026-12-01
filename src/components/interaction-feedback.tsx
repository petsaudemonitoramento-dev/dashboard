"use client";

import { useEffect } from "react";

// Native controls still own their events. This only paints a brief acknowledgement.
const ACTION = 'button,a[href],summary,[role="button"],[role="link"],[role="tab"],[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],input[type="button"],input[type="submit"],input[type="reset"],label[for],[data-click-feedback]';
export function InteractionFeedback() {
  useEffect(() => {
    const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      const target = event.target.closest(ACTION);
      if (!(target instanceof HTMLElement) || target.closest('[inert],[aria-disabled="true"],[disabled]') || target.matches(':disabled')) return;
      const previous = timers.get(target);
      if (previous !== undefined) clearTimeout(previous);
      target.dataset.pressFeedback = "true";
      timers.set(target, setTimeout(() => {
        delete target.dataset.pressFeedback;
        timers.delete(target);
      }, 180));
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      for (const [target, timer] of timers) {
        clearTimeout(timer);
        delete target.dataset.pressFeedback;
      }
    };
  }, []);
  return null;
}
