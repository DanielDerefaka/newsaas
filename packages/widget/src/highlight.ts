interface Theme {
  highlightColor?: string;
  overlayOpacity?: number;
}

let highlightElement: HTMLDivElement | null = null;
let overlayElement: HTMLDivElement | null = null;

export function showHighlight(targetElement: Element, theme: Theme): void {
  hideHighlight();

  const rect = targetElement.getBoundingClientRect();
  const padding = 4;

  overlayElement = document.createElement("div");
  overlayElement.className = "onboardflow-overlay";
  overlayElement.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, ${theme.overlayOpacity ?? 0.5});
    z-index: 999997;
    pointer-events: auto;
  `;

  const clipPath = `
    polygon(
      0% 0%,
      0% 100%,
      ${rect.left - padding}px 100%,
      ${rect.left - padding}px ${rect.top - padding}px,
      ${rect.right + padding}px ${rect.top - padding}px,
      ${rect.right + padding}px ${rect.bottom + padding}px,
      ${rect.left - padding}px ${rect.bottom + padding}px,
      ${rect.left - padding}px 100%,
      100% 100%,
      100% 0%
    )
  `;
  overlayElement.style.clipPath = clipPath;

  highlightElement = document.createElement("div");
  highlightElement.className = "onboardflow-highlight";
  highlightElement.style.cssText = `
    position: fixed;
    top: ${rect.top - padding}px;
    left: ${rect.left - padding}px;
    width: ${rect.width + padding * 2}px;
    height: ${rect.height + padding * 2}px;
    border: 2px solid ${theme.highlightColor || "#3b82f6"};
    border-radius: 4px;
    box-shadow: 0 0 0 4px ${theme.highlightColor || "#3b82f6"}33;
    pointer-events: none;
    z-index: 999998;
    transition: all 0.3s ease;
  `;

  document.body.appendChild(overlayElement);
  document.body.appendChild(highlightElement);

  const scrollHandler = () => {
    const newRect = targetElement.getBoundingClientRect();
    if (highlightElement) {
      highlightElement.style.top = `${newRect.top - padding}px`;
      highlightElement.style.left = `${newRect.left - padding}px`;
      highlightElement.style.width = `${newRect.width + padding * 2}px`;
      highlightElement.style.height = `${newRect.height + padding * 2}px`;
    }
    if (overlayElement) {
      const newClipPath = `
        polygon(
          0% 0%,
          0% 100%,
          ${newRect.left - padding}px 100%,
          ${newRect.left - padding}px ${newRect.top - padding}px,
          ${newRect.right + padding}px ${newRect.top - padding}px,
          ${newRect.right + padding}px ${newRect.bottom + padding}px,
          ${newRect.left - padding}px ${newRect.bottom + padding}px,
          ${newRect.left - padding}px 100%,
          100% 100%,
          100% 0%
        )
      `;
      overlayElement.style.clipPath = newClipPath;
    }
  };

  window.addEventListener("scroll", scrollHandler, true);
  window.addEventListener("resize", scrollHandler);

  (highlightElement as HTMLDivElement & { _scrollHandler?: () => void })._scrollHandler = scrollHandler;
}

export function hideHighlight(): void {
  if (highlightElement) {
    const handler = (highlightElement as HTMLDivElement & { _scrollHandler?: () => void })._scrollHandler;
    if (handler) {
      window.removeEventListener("scroll", handler, true);
      window.removeEventListener("resize", handler);
    }
    highlightElement.remove();
    highlightElement = null;
  }

  if (overlayElement) {
    overlayElement.remove();
    overlayElement = null;
  }
}
