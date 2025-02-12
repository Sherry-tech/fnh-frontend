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
    iOS: [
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
  }

  const os = detectPlatform() as keyof typeof allowedBrowsersList

  const userAgent = navigator.userAgent
  const browser = userAgent.split(' ')[0].split('/')[1] // Extract browser name
  const browserVersion = parseInt(userAgent.match(/^\d+/)?.[0] ?? '0', 10) // Extract major version

  // gathers all browsers based on OS
  const selectedList = allowedBrowsersList[os]

  // Check if chromium edge
  const isChromiumEdge = userAgent.split('Edge').length === 1 && userAgent.split('Edg').length > 1

  const isBrowserCompatible = selectedList.some(item => item.name === browser) || isChromiumEdge

  const isBrowserOutdated =
    selectedList.some(item => item.name === browser && item.supportedVersion > browserVersion) ||
    (isChromiumEdge && browserVersion < 80)

  return {
    isCompatible: !isBrowserOutdated || isBrowserCompatible || selectedList,
    compatibleBrowserList: selectedList
  }
}
