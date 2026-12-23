// Decap stores site-relative media paths and can also link to external images.
export function sitePath(path = '') {
  if (/^(https?:)?\/\//i.test(path)) return path;
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
}
