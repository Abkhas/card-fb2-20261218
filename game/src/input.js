// Pointer and keyboard input mapped to the fixed 1024x640 logical canvas.
export function createInput(canvas, handlers) {
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * 1024) / rect.width,
      y: ((event.clientY - rect.top) * 640) / rect.height,
    };
  }

  canvas.addEventListener('click', (event) => {
    const p = point(event);
    handlers.onClick?.(p.x, p.y, event);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
    }
    handlers.onKey?.(key, event);
  });
}
