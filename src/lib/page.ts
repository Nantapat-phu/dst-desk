/** Runs now and again each time a link swaps in another page, since page scripts themselves run only once. */
export function onPage(run: () => void): void {
  run();
  document.addEventListener('astro:after-swap', run);
}
