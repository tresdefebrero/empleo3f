export function reducedMotionPreference() {
  return window.matchMedia("(prefers-reduced-motion: reduce)");
}

export function prefersReducedMotion() {
  return reducedMotionPreference().matches;
}

export function preferredScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "instant" : "smooth";
}
