/**
 * Display name of a recruiter product. Product names double as identifiers (purchase state keys,
 * selected plan), so they stay English in data; only Recruiting Search has a translated name.
 */
export const productDisplayName = (name: string, t: (key: string) => string) =>
  name === 'Recruiting Search' ? t('recruiter.sidebar.recruitingSearch') : name
