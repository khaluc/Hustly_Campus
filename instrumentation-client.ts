// Browser extensions can stamp Next's metadata wrapper and the loading shell
// even after window.load. Keep those markers aside only until React mounts.
function prepareShell() {
  const loading = document.querySelector("body > .loading");
  if (!loading) return;
  const markers = new Map<Element, Map<string, string>>();
  function hold(element: Element, name: string) {
    if (
      name !== "bis_skin_checked" &&
      name !== "bis_register" &&
      !/^__processed_[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}__$/.test(name)
    )
      return;
    const value = element.getAttribute(name);
    if (value === null) return;
    const saved = markers.get(element) ?? new Map<string, string>();
    saved.set(name, value);
    markers.set(element, saved);
    element.removeAttribute(name);
  }
  const observer = new MutationObserver((changes) => {
    if (!loading.isConnected) {
      observer.disconnect();
      for (const [element, attrs] of markers) {
        if (!element.isConnected) continue;
        for (const [name, value] of attrs)
          if (!element.hasAttribute(name)) element.setAttribute(name, value);
      }
      return;
    }
    for (const { target, attributeName } of changes)
      if (target instanceof Element && attributeName)
        hold(target, attributeName);
  });
  for (const element of document.querySelectorAll(
    "html, body, body > div[hidden], body > .loading",
  )) {
    for (const name of element.getAttributeNames()) hold(element, name);
    observer.observe(element, {
      attributes: true,
      childList: element === document.body,
    });
  }
}

if (process.env.NODE_ENV === "development") {
  if (
    document.readyState === "loading" &&
    !document.querySelector("body > .loading")
  )
    document.addEventListener("DOMContentLoaded", prepareShell, { once: true });
  else prepareShell();
}
