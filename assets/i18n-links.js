/* Locale pages only (not loaded by any English page). PROPOSED, not approved. v3.
 * Dashboard links (a[data-dash]) keep their own query parameters and #fragment exactly as written.
 * A landing-page parameter is copied onto them ONLY if its key is on the approved list below.
 * - The approved list is filled by build.py from routes.json referral_forwarding.approved_keys.
 *   It is EMPTY until the owner approves keys, so today this script changes no link at all.
 * - Held pending a consent/privacy review: blanket forwarding, ad click ids (gclid, gbraid, wbraid,
 *   dclid, fbclid, msclkid, ttclid, li_fat_id, _gl) and any unknown key. They are never copied.
 * - A key already on the link is never overwritten or removed.
 * - Raw text is kept byte for byte: no decoding or re-encoding (%20 stays %20, %26 stays %26).
 * - An approved entry ending in * matches by prefix (e.g. utm_*). Keys compare case-sensitively.
 * History: v1 (59fe17c) used an unapproved allow-list and re-encoded values; v2 (70d2b02) forwarded
 * every parameter. Both superseded; see records EG-17. */
(function () {
  var APPROVED = /*APPROVED_KEYS*/[];
  if (!APPROVED.length) return;
  function key(seg) {
    var k = seg.split('=')[0];
    try { return decodeURIComponent(k.replace(/\+/g, ' ')); } catch (e) { return k; }
  }
  function approved(k) {
    for (var i = 0; i < APPROVED.length; i++) {
      var a = APPROVED[i];
      if (a.charAt(a.length - 1) === '*' ? k.indexOf(a.slice(0, -1)) === 0 : k === a) return true;
    }
    return false;
  }
  function run() {
    var q = location.search.split('#')[0].replace(/^\?/, '');
    if (!q) return;
    var incoming = q.split('&').filter(function (s) { return s && key(s) && approved(key(s)); });
    if (!incoming.length) return;
    var links = document.querySelectorAll('a[data-dash]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      var hash = '', h = href.indexOf('#');
      if (h >= 0) { hash = href.slice(h); href = href.slice(0, h); }
      var qi = href.indexOf('?');
      var base = qi >= 0 ? href.slice(0, qi) : href;
      var own = qi >= 0 ? href.slice(qi + 1).split('&').filter(Boolean) : [];
      var have = {};
      own.forEach(function (s) { have[key(s)] = true; });
      var add = incoming.filter(function (s) { return !have[key(s)]; });
      if (!add.length) continue;
      links[i].setAttribute('href', base + '?' + own.concat(add).join('&') + hash);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
