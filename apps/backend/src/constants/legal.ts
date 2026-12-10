/** Days between publishing a new version of a legal document and the day it takes effect, when the publisher doesn't choose a date. */
export const LEGAL_NOTICE_DAYS = 15;

/**
 * Days a user can keep using the app, after a version that requires acceptance took effect, before the app sends them to the page
 * where they accept it or sign out. Until then a prompt is shown instead.
 * FIXME: Placeholder, the period is a legal decision.
 */
export const LEGAL_ENFORCEMENT_GRACE_DAYS = 30;

/** Time, in seconds, the published versions and each user's last acceptance are kept in the cache before being read from the database again. */
export const LEGAL_CACHE_TTL_IN_SECONDS = 30;
