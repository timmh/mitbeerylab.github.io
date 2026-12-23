export function initGallery(root: ParentNode) {
  const modal = root.querySelector<HTMLDialogElement>('#gallery-modal')!;
  const image = modal.querySelector('img')!;
  root.querySelectorAll<HTMLAnchorElement>('.gallery-thumb').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img')!.alt;
      modal.showModal();
    });
  });
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
}
