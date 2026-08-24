import type { Platforms } from "~/ts/types/general.types"

export const isBrowserCompatible = () => {
  const allowedBrowsersList: Platforms = {
    Windows: [
      {
        name: 'Chrome',
        downloadLink: 'https://www.google.com/chrome/',
        img: '/images/browsers/chrome.png',
        supportedVersion: 80, // least supported version, check that everything works with the current verison of testing and place it here.
      },
      {
        name: 'Firefox',
        downloadLink: 'https://www.mozilla.org/firefox/new/',
        img: '/images/browsers/firefox.png',
        supportedVersion: 78,
      },
      {
        name: 'Opera',
        downloadLink: 'https://www.opera.com/',
        img: '/images/browsers/opera.png',
        supportedVersion: 70,
      },
    ],
    macOS: [
      {
        name: 'Chrome',
        downloadLink: 'https://www.google.com/chrome/',
        img: '/images/browsers/chrome.png',
        supportedVersion: 80,
      },
      {
        name: 'Firefox',
        downloadLink: 'https://www.mozilla.org/en-US/firefox/new/',
        img: '/images/browsers/firefox.png',
        supportedVersion: 78,
      },
      {
        name: 'Opera',
        downloadLink: 'https://www.opera.com/',
        img: '/images/browsers/opera.png',
        supportedVersion: 70,
      },
      {
        name: 'Safari',
        downloadLink: 'https://support.apple.com/downloads/safari',
        img: '/images/browsers/safari.png',
        supportedVersion: 13,
      },
    ],
    Linux: [
      {
        name: 'Chrome',
        downloadLink: 'https://www.google.com/chrome/',
        img: '/images/browsers/chrome.png',
        supportedVersion: 80,
      },
      {
        name: 'Firefox',
        downloadLink: 'https://www.mozilla.org/en-US/firefox/new/',
        img: '/images/browsers/firefox.png',
        supportedVersion: 78,
      },
      {
        name: 'Opera',
        downloadLink: 'https://www.opera.com/',
        img: '/images/browsers/opera.png',
        supportedVersion: 70,
      },
    ],
    Android: [
      {
        name: 'Chrome',
        downloadLink: 'https://www.google.com/chrome/',
        img: '/images/browsers/chrome.png',
        supportedVersion: 80,
      },
      {
        name: 'Firefox',
        downloadLink: 'https://www.mozilla.org/en-US/firefox/new/',
        img: '/images/browsers/firefox.png',
        supportedVersion: 78,
      },
      {
        name: 'Opera',
        downloadLink: 'https://www.opera.com/',
        img: '/images/browsers/opera.png',
        supportedVersion: 70,
      },
    ],
    // Safari is intentionally absent here: on iOS it is the one browser the
    // interview recorder cannot run in, so it gets gated behind the modal.
    // supportedVersion is 0 across the board because on iOS the engine ships
    // with the OS, not the browser — Opera for iOS reports OPT/5.4, which the
    // desktop floor of 70 would read as "outdated". iOS gates on brand only.
    iOS: [
      {
        name: 'Chrome',
        downloadLink: 'https://www.google.com/chrome/',
        img: '/images/browsers/chrome.png',
        supportedVersion: 0,
      },
      {
        name: 'Firefox',
        downloadLink: 'https://www.mozilla.org/en-US/firefox/new/',
        img: '/images/browsers/firefox.png',
        supportedVersion: 0,
      },
      {
        name: 'Opera',
        downloadLink: 'https://www.opera.com/',
        img: '/images/browsers/opera.png',
        supportedVersion: 0,
      },
    ],
  }

  const os = detectPlatform()
  const { name, version } = detectBrowser()

  // An unknown platform falls back to the desktop list instead of blowing up on
  // an undefined lookup — it is the same set every desktop OS allows.
  const selectedList = allowedBrowsersList[os as keyof Platforms] ?? allowedBrowsersList.Windows

  // Never block a client we merely failed to parse: the native app browses with
  // a CFNetwork/Darwin user agent that carries neither a platform nor a browser
  // token, and it has to keep working.
  const isUnrecognised = os === 'Unknown' || !name

  // Check if chromium edge
  const userAgent = navigator.userAgent
  const isChromiumEdge = userAgent.split('Edge').length === 1 && userAgent.split('Edg').length > 1

  const isSupported = selectedList.some(item => item.name === name) || isChromiumEdge

  const isOutdated =
    selectedList.some(item => item.name === name && item.supportedVersion > version) ||
    (isChromiumEdge && version < 80)

  return {
    isCompatible: isUnrecognised || (isSupported && !isOutdated),
    // Supported but too old — the modal asks for an update instead of a switch.
    isOutdated: !isUnrecognised && isSupported && isOutdated,
    compatibleBrowserList: selectedList,
  }
}
