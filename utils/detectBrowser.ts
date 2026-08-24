/**
 * Resolves the browser name/major version the same way v1 did with Bowser, so
 * the names line up with the allowed browser lists ('Chrome', 'Firefox',
 * 'Opera', 'Safari'). On iOS every browser is WebKit under the hood but still
 * carries its own vendor token (CriOS / FxiOS / OPiOS), which is what makes the
 * "Safari only on iOS" gate possible in the first place.
 */
export const detectBrowser = (): { name: string; version: number } => {
  const userAgent = navigator.userAgent

  // Order matters: Edge and Opera user agents also contain "Chrome", and nearly
  // every user agent ends with "Safari/xxx".
  const browsers = [
    { name: 'Internet Explorer', regex: /(?:MSIE |Trident\/.*rv:)(\d+)/ },
    { name: 'Microsoft Edge', regex: /(?:Edge|EdgA|EdgiOS|Edg)\/(\d+)/ },
    { name: 'Opera', regex: /(?:OPR|OPiOS|OPT|Opera)\/(\d+)/ },
    { name: 'Firefox', regex: /(?:Firefox|FxiOS)\/(\d+)/ },
    // Samsung Internet keeps its Chrome token and is deliberately read as Chrome:
    // it is Chromium, and production has 31/31 clean recordings from it.
    { name: 'Chrome', regex: /(?:Chrome|CriOS|Chromium)\/(\d+)/ },
    { name: 'Safari', regex: /Version\/(\d+)[\d.]*\s.*Safari\// },
    // In-app browsers (WhatsApp, Instagram, …) drop the "Version/" token but are
    // still WebKit — Bowser reported those as Safari too.
    { name: 'Safari', regex: /AppleWebKit\/(\d+)/ },
  ]

  for (const { name, regex } of browsers) {
    const version = userAgent.match(regex)?.[1]
    if (version) return { name, version: parseInt(version, 10) }
  }

  return { name: '', version: 0 }
}
