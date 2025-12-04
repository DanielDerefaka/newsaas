import type { SelectorMeta } from "@/shared/types";

export function generateSelector(element: HTMLElement): SelectorMeta {
  const tagName = element.tagName.toLowerCase();
  const id = element.id || undefined;
  const classes = Array.from(element.classList);
  const text = getElementText(element);
  const ariaLabel = element.getAttribute("aria-label") || undefined;
  const dataTestId = element.getAttribute("data-testid") || undefined;
  const attributes = getRelevantAttributes(element);

  const selector = buildUniqueSelector(element);
  const xpath = getXPath(element);

  return {
    tagName,
    id,
    classes,
    text,
    xpath,
    ariaLabel,
    dataTestId,
    attributes: {
      ...attributes,
      cssSelector: selector,
    },
  };
}

function getElementText(element: HTMLElement): string | undefined {
  const text = element.innerText?.trim();
  if (text && text.length <= 100) {
    return text;
  }
  return undefined;
}

function getRelevantAttributes(element: HTMLElement): Record<string, string> {
  const attrs: Record<string, string> = {};
  const relevantAttrs = [
    "type",
    "name",
    "placeholder",
    "href",
    "src",
    "alt",
    "title",
    "role",
    "data-testid",
    "data-id",
  ];

  for (const attr of relevantAttrs) {
    const value = element.getAttribute(attr);
    if (value) {
      attrs[attr] = value;
    }
  }

  return attrs;
}

function buildUniqueSelector(element: HTMLElement): string {
  if (element.id && document.querySelectorAll(`#${CSS.escape(element.id)}`).length === 1) {
    return `#${CSS.escape(element.id)}`;
  }

  const testId = element.getAttribute("data-testid");
  if (testId && document.querySelectorAll(`[data-testid="${testId}"]`).length === 1) {
    return `[data-testid="${testId}"]`;
  }

  const ariaLabel = element.getAttribute("aria-label");
  if (ariaLabel && document.querySelectorAll(`[aria-label="${ariaLabel}"]`).length === 1) {
    return `[aria-label="${ariaLabel}"]`;
  }

  return getCssPath(element);
}

function getCssPath(element: HTMLElement): string {
  const path: string[] = [];
  let current: HTMLElement | null = element;

  while (current && current !== document.body) {
    let selector = current.tagName.toLowerCase();

    if (current.id) {
      selector = `#${CSS.escape(current.id)}`;
      path.unshift(selector);
      break;
    }

    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        (el) => el.tagName === current!.tagName
      );
      if (siblings.length > 1) {
        const index = siblings.indexOf(current) + 1;
        selector += `:nth-of-type(${index})`;
      }
    }

    path.unshift(selector);
    current = parent;
  }

  return path.join(" > ");
}

function getXPath(element: HTMLElement): string {
  const parts: string[] = [];
  let current: HTMLElement | null = element;

  while (current && current !== document.body) {
    let part = current.tagName.toLowerCase();

    if (current.id) {
      part = `//${current.tagName.toLowerCase()}[@id="${current.id}"]`;
      parts.unshift(part);
      break;
    }

    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        (el) => el.tagName === current!.tagName
      );
      if (siblings.length > 1) {
        const index = siblings.indexOf(current) + 1;
        part += `[${index}]`;
      }
    }

    parts.unshift(part);
    current = parent;
  }

  return "/" + parts.join("/");
}

export function findElement(selectorMeta: SelectorMeta): Element | null {
  if (selectorMeta.id) {
    const el = document.getElementById(selectorMeta.id);
    if (el) return el;
  }

  if (selectorMeta.dataTestId) {
    const el = document.querySelector(`[data-testid="${selectorMeta.dataTestId}"]`);
    if (el) return el;
  }

  if (selectorMeta.ariaLabel) {
    const el = document.querySelector(`[aria-label="${selectorMeta.ariaLabel}"]`);
    if (el) return el;
  }

  if (selectorMeta.attributes?.cssSelector) {
    try {
      const el = document.querySelector(selectorMeta.attributes.cssSelector);
      if (el) return el;
    } catch {
      // Invalid selector
    }
  }

  return null;
}
