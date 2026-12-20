/*!
 * Check Streaming Country: a zero-dependency bookmarklet
 * https://github.com/topvpncompare/vpn-diagnostic-tools
 * MIT License, Copyright (c) 2026 TopVPNCompare
 *
 * Takes the highlighted text on the current page (or a cleaned-up page title
 * when nothing is highlighted) and opens the TopVPNCompare region finder.
 *
 * This is the readable source. The minified copies in install.html and
 * README.md must be updated whenever this file changes. Because the code runs
 * from a javascript: URL, do not use percent signs, hash signs or raw
 * non-ASCII characters in it.
 */
(function () {
  var FINDER = 'https://topvpncompare.com/tools/where-to-watch-finder/?q=';

  function tidy(text) {
    return String(text || '')
      .replace(/[\u200e\u200f]/g, '') // invisible direction marks (Letterboxd)
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanPageTitle(title) {
    return tidy(title)
      // "(3) Title": unread-notification counters
      .replace(/^\(\d+\) /, '')
      // "Prime Video: Title"
      .replace(/^Prime Video: /i, '')
      // "Watch Title | Netflix": drop "Watch" only when a streaming site follows
      .replace(/^Watch (.+ [-|\u2013\u2014] (?:Netflix|Prime Video|Disney\+|Hulu|HBO Max|Apple TV|Paramount\+|Peacock))/i, '$1')
      // "Title (2010) directed by Someone ... Letterboxd"
      .replace(/ directed by .+Letterboxd$/i, '')
      // "Title streaming: where to watch online?" (JustWatch)
      .replace(/ streaming: where to watch.*$/i, '')
      // "Title - IMDb", "Title | Netflix Official Site", ...
      .replace(/ [-|\u2013\u2014\u2022\u00b7] (?:IMDb|Netflix(?: Official Site)?|Prime Video|Disney\+|Hulu|HBO Max|Apple TV\+?|Paramount\+|Peacock|Rotten Tomatoes|Metacritic|Letterboxd|JustWatch|Wikipedia|Trakt|TV Guide|The Movie Database(?: \(TMDB\))?)$/i, '')
      // "Title (2010)", "Title (TV Series 2008-2013)", "Title (film)"
      .replace(/ \((?:[^()]*\d{4}[^()]*|(?:film|movie|TV series|miniseries))\)$/i, '')
      .trim();
  }

  var query = tidy(window.getSelection && window.getSelection()) || cleanPageTitle(document.title);
  if (!query) query = tidy(window.prompt('Which movie or show?'));
  if (query) window.open(FINDER + encodeURIComponent(query.slice(0, 150).trim()), '_blank', 'noopener');
})();
