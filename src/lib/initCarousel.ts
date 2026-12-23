export function initCarousel(root: ParentNode, autoplay = true, initial = 0) {
  const carousel = root.querySelector<HTMLElement>('#carousel');
  if (carousel && carousel.querySelectorAll('.item').length > 1) {
    const items = carousel.querySelectorAll<HTMLElement>('.item');
    const dots = carousel.querySelectorAll('li');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;

    function show(index: number) {
      const next = (index + items.length) % items.length;
      if (next === current) return;
      const direction = index > current ? 1 : -1;
      items[current].classList.remove('active');
      items[next].classList.add('active');
      if (carousel?.isConnected && !reducedMotion.matches) {
        items[next].animate(
          [{ transform: `translateX(${direction * 100}%)` }, { transform: 'translateX(0)' }],
          { duration: 500, easing: 'ease-in-out' },
        );
      }
      dots[current].classList.remove('active');
      dots[next].classList.add('active');
      dots[current].querySelector('button')!.ariaCurrent = 'false';
      dots[next].querySelector('button')!.ariaCurrent = 'true';
      current = next;
    }

    if (initial > 0 && initial < items.length) show(initial);
    dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
    carousel.querySelector('.left')!.addEventListener('click', () => show(current - 1));
    carousel.querySelector('.right')!.addEventListener('click', () => show(current + 1));
    carousel.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    });
    if (autoplay) setInterval(() => {
      if (!document.hidden && !reducedMotion.matches && !carousel.matches(':hover, :focus-within')) {
        show(current + 1);
      }
    }, 4000);
  }
}
