export function initActivityFilters(root: ParentNode) {
  const filters = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const items = root.querySelectorAll<HTMLElement>('.outreach-item');
  filters.forEach(button => button.addEventListener('click', () => {
    button.ariaPressed = String(button.ariaPressed !== 'true');
    const active = filters.filter(filter => filter.ariaPressed === 'true');
    items.forEach(item => {
      item.hidden = !!active.length && !active.some(filter => filter.dataset.filter === item.dataset.type);
    });
  }));
}
