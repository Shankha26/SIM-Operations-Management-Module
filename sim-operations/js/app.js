import { initializeLayout } from './layout.js';

document.addEventListener('DOMContentLoaded', () => {
  // Build the layout frame
  initializeLayout();

  // Remove opacity-0 helper to trigger page fade-in
  document.body.classList.remove('opacity-0');
});
