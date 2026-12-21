/* global localStorage, window, document */
try {
  const savedTheme = localStorage.getItem('geolandmark.theme');
  const dark = savedTheme
    ? savedTheme === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (dark) document.documentElement.classList.add('dark');
} catch {
  // React applies the system theme if local storage is unavailable.
}
