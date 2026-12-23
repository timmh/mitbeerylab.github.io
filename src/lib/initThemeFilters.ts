export function initThemeFilters(root: ParentNode) {
  const filters = [...root.querySelectorAll<HTMLButtonElement>('button[data-theme]')];
  const entries = [...root.querySelectorAll<HTMLElement>('[data-themes]')].map(item => ({
    item, themes: JSON.parse(item.dataset.themes!) as string[],
  }));
  filters.forEach(button => button.addEventListener('click', () => {
    button.ariaPressed = String(button.ariaPressed !== 'true');
    const active = filters.filter(filter => filter.ariaPressed === 'true');
    for (const { item, themes } of entries) {
      item.hidden = !active.every(filter => themes.includes(filter.dataset.theme!));
    }
  }));
}
