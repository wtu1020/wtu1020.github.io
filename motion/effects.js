// Animate revealed cards once, including cards supplied after hydration.
// Content stays visible when JS, motion or IntersectionObserver is unavailable.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const selector = '.moduleHead, .sectionHead, .listingItem, .moduleCard, .homeContact';
  const seen = new WeakSet();
  const active = new Set();
  const reveal = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      const node = entry.target;
      if (!entry.isIntersecting) continue;
      reveal.unobserve(node);
      if (reduce.matches || node.matches(':focus-within') || entry.boundingClientRect.top < 0) continue;
      const animation = node.animate([
        {opacity: 0.15, translate: '0 12px'},
        {opacity: 1, translate: '0 0'}
      ], {duration: 480, easing: 'cubic-bezier(.2,.72,.25,1)', delay: Math.min(order++, 3)*45, fill: 'backwards'});
      active.add(animation);
      animation.onfinish = animation.oncancel = () => active.delete(animation);
    }
  });
  function watch(node) {
    if (seen.has(node)) return;
    seen.add(node);
    reveal.observe(node);
  }
  document.querySelectorAll(selector).forEach(watch);
  new MutationObserver(changes => {
    for (const change of changes) {
      for (const node of change.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(selector)) watch(node);
        node.querySelectorAll(selector).forEach(watch);
      }
    }
  }).observe(document.body, {subtree:true, childList:true});
  reduce.addEventListener('change', () => {
    if (reduce.matches) for (const animation of active) animation.cancel();
  });
})();
