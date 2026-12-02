/* Quote form help (owner, 1 Dec 2026). Tidies what people type, suggests a fix for likely typos, sets browser autofill
   and covers a failed address lookup. It never blocks a step or a submission, sends nothing and stores nothing.
   The buyer's plugin files are not edited: this runs alongside them and uses their class names. */
(function () {
  'use strict';

  /* ---------- names ---------- */
  var SPECIAL = {
    'ø': 'o', 'Ø': 'O', 'ł': 'l', 'Ł': 'L', 'ß': 'ss', 'æ': 'ae', 'Æ': 'Ae', 'œ': 'oe', 'Œ': 'Oe',
    'đ': 'd', 'Đ': 'D', 'ð': 'd', 'Ð': 'D', 'þ': 'th', 'Þ': 'Th', 'ı': 'i'
  };

  // The form accepts only A-Z, hyphen, straight apostrophe and spaces. final = the person has left the field.
  function cleanName(value, final) {
    var out = String(value)
      .replace(/[‘’‚‛ʹʼˈ′`´＇]/g, "'")
      .replace(/[‐‑‒–—―−]/g, '-')
      .replace(/ /g, ' ')
      .replace(/[øØłŁßæÆœŒđĐðÐþÞı]/g, function (c) { return SPECIAL[c]; })
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (final) out = out.replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();
    return out;
  }

  /* ---------- phone ---------- */
  function checkPhone(value) {
    var raw = String(value).trim();
    if (!raw) return { value: raw };
    var s = raw.replace(/[\s().\- ‐-―]/g, '');
    if (!/^\+?\d+$/.test(s)) {
      return { value: raw, hint: 'Please enter one phone number, using numbers only.' };
    }
    s = s.replace(/^(\+44|0044)0?/, '0');
    if (/^44[127]\d{9}$/.test(s)) s = '0' + s.slice(2);
    if (/^[127]\d{9}$/.test(s)) {
      return { value: s, hint: 'It looks like the 0 is missing from the start.', suggestion: '0' + s };
    }
    if (/^0(3|5|8|9)/.test(s)) {
      return { value: s, hint: 'Please give a mobile number, or a landline starting 01 or 02.' };
    }
    if (s.charAt(0) !== '0') return { value: s, hint: 'UK phone numbers start with 0, for example 07 for a mobile.' };
    var mobile = s.slice(0, 2) === '07';
    var min = mobile ? 11 : 10;
    if (s.length < min) {
      var short = min - s.length;
      return { value: s, hint: 'That number looks ' + short + (short === 1 ? ' digit' : ' digits') + ' short.' };
    }
    if (s.length > 11) {
      var extra = s.length - 11;
      return { value: s, hint: 'That number looks ' + extra + (extra === 1 ? ' digit' : ' digits') + ' too long.' };
    }
    if (/(\d)\1{6}/.test(s) || /0123456|1234567|2345678|3456789|4567890/.test(s)) {
      return { value: s, hint: 'That looks like an example number. Please check it, so we can reach you about your quote.' };
    }
    return { value: s };
  }

  /* ---------- postcode ---------- */
  var PC = /^(?:GIR0AA|(?:[A-PR-UWYZ]\d[\dA-HJKPSTUW]?|[A-PR-UWYZ][A-HK-Y]\d[\dABEHMNPRVWXY]?)\d[ABD-HJLNP-UW-Z]{2})$/;
  var SWAP = { '0': 'O', 'O': '0', '1': 'I', 'I': '1' };
  var PC_EG = 'for example SW1A 1AA';

  function spaced(c) { return c.slice(0, -3) + ' ' + c.slice(-3); }

  function checkPostcode(value) {
    var raw = String(value).trim();
    if (!raw) return { value: raw };
    var c = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (PC.test(c)) return { value: spaced(c) };
    if (/^\d/.test(raw)) {
      return { value: raw, hint: 'Please enter just your postcode here, ' + PC_EG + '.' };
    }
    if (/^[A-Z]{1,2}\d[A-Z\d]?$/.test(c)) {
      return { value: raw, hint: 'Please enter your full postcode, ' + PC_EG + '.' };
    }
    if (c.length >= 5 && c.length <= 7) {
      // letter O for zero, letter I for one (and the reverse): suggest only when one reading needs the fewest swaps
      var spots = [];
      for (var i = 0; i < c.length; i++) if (SWAP[c.charAt(i)]) spots.push(i);
      var best = [], bestCount = 99;
      for (var mask = 1; spots.length && mask < (1 << spots.length); mask++) {
        var chars = c.split(''), count = 0;
        for (var j = 0; j < spots.length; j++) {
          if (mask & (1 << j)) { chars[spots[j]] = SWAP[chars[spots[j]]]; count++; }
        }
        var cand = chars.join('');
        if (!PC.test(cand)) continue;
        if (count < bestCount) { best = [cand]; bestCount = count; } else if (count === bestCount) best.push(cand);
      }
      if (best.length === 1) return { value: raw, hint: 'Please check your postcode.', suggestion: spaced(best[0]) };
    }
    return { value: raw, hint: 'Please check your postcode, ' + PC_EG + '.' };
  }

  /* ---------- email ---------- */
  var DOMAINS = ['gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.co.uk', 'outlook.com', 'outlook.co.uk',
    'live.com', 'live.co.uk', 'msn.com', 'yahoo.com', 'yahoo.co.uk', 'ymail.com', 'rocketmail.com', 'icloud.com',
    'me.com', 'mac.com', 'aol.com', 'aol.co.uk', 'btinternet.com', 'btopenworld.com', 'sky.com', 'virginmedia.com',
    'ntlworld.com', 'blueyonder.co.uk', 'talktalk.net', 'tiscali.co.uk', 'protonmail.com', 'proton.me', 'mail.com',
    'gmx.com', 'gmx.co.uk', 'email.com', 'fastmail.com', 'zoho.com'];
  var KNOWN_BAD = {
    'gmail.co.uk': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.om': 'gmail.com', 'gmail.cm': 'gmail.com',
    'hotmail.co': 'hotmail.com', 'yahoo.co': 'yahoo.com', 'outlook.co': 'outlook.com', 'icloud.co': 'icloud.com',
    'icloud.co.uk': 'icloud.com'
  };

  // edits between two strings, counting a swap of neighbouring letters as one
  function distance(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }

  function suggestDomain(domain) {
    if (DOMAINS.indexOf(domain) !== -1) return null;
    if (KNOWN_BAD[domain]) return KNOWN_BAD[domain];
    var fixed = domain
      .replace(/\.(con|cmo|ocm|coom|comm|vom|xom|cim|clm|cpm)$/, '.com')
      .replace(/\.(couk|co\.u|co\.ik|co\.uj|co\.ul|co\.ukk|c\.uk|co\.yk)$/, '.co.uk');
    if (fixed !== domain) {
      if (KNOWN_BAD[fixed]) return KNOWN_BAD[fixed];
      if (DOMAINS.indexOf(fixed) !== -1) return fixed;
    }
    var found = [], best = 99;
    DOMAINS.forEach(function (known) {
      var limit = known.length >= 11 ? 2 : 1;
      var n = distance(fixed, known);
      if (n > limit || known.length < 7) return;
      if (n < best) { found = [known]; best = n; } else if (n === best) found.push(known);
    });
    if (found.length === 1) return found[0];
    return fixed !== domain ? fixed : null;
  }

  // providers common enough that a missing @ or ending can be put back with confidence
  var COMMON = ['gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.co.uk', 'outlook.com', 'outlook.co.uk',
    'live.co.uk', 'yahoo.com', 'yahoo.co.uk', 'icloud.com', 'btinternet.com', 'aol.com'];
  var BARE = { gmail: 'gmail.com', googlemail: 'googlemail.com', icloud: 'icloud.com', btinternet: 'btinternet.com' };

  // "johngmail.com", "john#gmial.com": the address with the @ put back, or undefined when it is not obvious
  function addAt(s) {
    var lower = s.toLowerCase(), found;
    function build(length, domain) {
      var local = s.slice(0, s.length - length).replace(/[#"'*~.,;:]+$/, '');
      return local.length > 1 ? local + '@' + domain : undefined;
    }
    // spelled correctly
    var spelled = false;
    COMMON.forEach(function (d) {
      if (!spelled && lower.slice(-d.length) === d) { spelled = true; found = build(d.length, d); }
    });
    // nothing in front of the provider means there is no address to offer
    if (spelled) return found;
    // one slip in the provider's name: the first letter must be right, so the person's own name is never eaten
    [0, 1, -1].forEach(function (extra) {
      if (found) return;
      var hits = [];
      COMMON.forEach(function (d) {
        var length = d.length + extra, tail = lower.slice(-length);
        if (tail.length === length && tail.charAt(0) === d.charAt(0) && distance(tail, d) === 1) hits.push(build(length, d));
      });
      if (hits.length === 1) found = hits[0];
    });
    return found;
  }

  function checkEmail(value) {
    var typed = String(value).trim();
    // "john at gmail.com"
    if (typed.indexOf('@') === -1 && /\s+at\s+/i.test(typed)) {
      var spoken = checkEmail(typed.replace(/\s+at\s+/i, '@'));
      return { value: typed, hint: 'An email address needs an @ sign.', suggestion: spoken.suggestion || spoken.value };
    }
    var s = String(value).replace(/\s+/g, '').replace(/[.,;:]+$/, '').replace(/@{2,}/g, '@');
    if (!s) return { value: s };
    var at = s.lastIndexOf('@');
    if (at === -1) return { value: s, hint: 'An email address needs an @ sign.', suggestion: addAt(s) };
    var local = s.slice(0, at);
    var domain = s.slice(at + 1).toLowerCase().replace(/,/g, '.').replace(/\.{2,}/g, '.');
    s = local + '@' + domain;
    if (!local || !domain || local.indexOf('@') !== -1) return { value: s, hint: 'Please check your email address.' };
    var better = BARE[domain] || suggestDomain(domain);
    if (better) return { value: s, hint: 'Please check your email address.', suggestion: local + '@' + better };
    if (domain.indexOf('.') === -1) return { value: s, hint: 'The part after the @ looks incomplete.' };
    return { value: s };
  }

  var core = { cleanName: cleanName, checkPhone: checkPhone, checkPostcode: checkPostcode, checkEmail: checkEmail };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return; }

  /* ---------- page wiring ---------- */
  var NAMES = { first_name: 1, last_name: 1, full_name: 1 };
  var CHECKS = { telephone: checkPhone, telephone_1: checkPhone, email: checkEmail, postcode: checkPostcode };
  var AUTOFILL = {
    first_name: 'given-name', last_name: 'family-name', full_name: 'name',
    telephone: 'tel', telephone_1: 'tel', email: 'email', postcode: 'postal-code'
  };

  function mine(el) {
    return el && el.tagName === 'INPUT' && AUTOFILL[el.name] && el.closest('form.vmform');
  }
  function resize(input) {
    if (window.vmjQuery) window.vmjQuery(input.closest('form')).trigger('set-height');
  }
  function holder(input) {
    return input.closest('.vmform-input-wrap') || input;
  }
  function clearHint(input) {
    var box = input.slcHint;
    if (!box) return;
    box.remove();
    input.slcHint = null;
    resize(input);
  }
  function say(input, text, suggestion) {
    clearHint(input);
    var box = document.createElement('div');
    box.className = 'slc-fix';
    box.setAttribute('role', 'status');
    var p = document.createElement('span');
    p.textContent = suggestion ? text + ' Did you mean ' + suggestion + '?' : text;
    box.appendChild(p);
    if (suggestion) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = 'Yes, use this';
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () {
        input.value = suggestion;
        clearHint(input);
        // put a phone keyboard away: the correction is done
        if (document.activeElement === input) input.blur();
        // let the form re-check the corrected value
        if (window.vmjQuery) window.vmjQuery(input).trigger('change').trigger('blur');
        else input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      box.appendChild(b);
    }
    var at = holder(input);
    at.parentNode.insertBefore(box, at.nextSibling);
    input.slcHint = box;
    resize(input);
  }

  // Runs before the form's own checks (capture phase), so they see the tidied value.
  function settle(input) {
    if (NAMES[input.name]) {
      var name = cleanName(input.value, true).slice(0, input.maxLength > 0 ? input.maxLength : 60);
      if (name !== input.value) input.value = name;
      return;
    }
    var check = CHECKS[input.name];
    if (!check) return;
    var r = check(input.value);
    if (r.value !== input.value) input.value = r.value;
    if (r.hint) say(input, r.hint, r.suggestion); else clearHint(input);
  }

  ['focusout', 'blur', 'change'].forEach(function (type) {
    document.addEventListener(type, function (e) { if (mine(e.target)) settle(e.target); }, true);
  });
  document.addEventListener('input', function (e) {
    var input = e.target;
    if (!mine(input)) return;
    if (input.slcHint) clearHint(input);
    if (!NAMES[input.name] || e.isComposing) return;
    var next = cleanName(input.value, false);
    if (next === input.value) return;
    var caret = cleanName(input.value.slice(0, input.selectionStart), false).length;
    input.value = next;
    input.setSelectionRange(caret, caret);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && mine(e.target)) settle(e.target);
  }, true);

  /* ---------- address lookup that never answers, or fails ---------- */
  var LOOKUP = '/AddressCapture/GetFullAddress';
  var waiting = null;

  function lookupFailed() {
    clearTimeout(waiting);
    document.querySelectorAll('form.vmform input[name="postcode"]').forEach(function (input) {
      // the automatic address step handles its own failures
      if (input.closest('form[data-slc-auto]')) return;
      var field = input.closest('.vmform-field');
      if (!field) return;
      var find = field.querySelector('.vmform-address-find-button');
      if (find) find.textContent = input.getAttribute('data-find-button-text') || 'Find Address';
      // only the postcode box the person is on
      if (!input.value || input.offsetParent === null) return;
      // manual entry is a page setting: test pages have it, other pages may not
      var manual = field.querySelector('.vmform-address-manually-link');
      if (manual && manual.offsetParent !== null) {
        manual.click();
        say(input, 'We could not look up that address. Please type it in below.');
      } else {
        say(input, 'We could not look up that address. Please check your postcode and press Find Address again.');
      }
    });
  }

  function watchLookup() {
    var $ = window.vmjQuery;
    if (!$ || watchLookup.done) return;
    watchLookup.done = true;
    function isLookup(s) { return s && String(s.url).indexOf(LOOKUP) !== -1; }
    $(document)
      .ajaxSend(function (e, xhr, s) {
        if (!isLookup(s)) return;
        clearTimeout(waiting);
        document.querySelectorAll('form.vmform input[name="postcode"]').forEach(clearHint);
        // after 12 seconds give up: aborting raises ajaxError, and stops a late reply landing on top of manual entry
        waiting = setTimeout(function () { xhr.abort(); }, 12000);
      })
      .ajaxSuccess(function (e, xhr, s) { if (isLookup(s)) clearTimeout(waiting); })
      .ajaxError(function (e, xhr, s) { if (isLookup(s)) lookupFailed(); });
  }

  /* ---------- set up ---------- */
  function setup() {
    document.querySelectorAll('form.vmform input').forEach(function (input) {
      if (!AUTOFILL[input.name]) return;
      input.setAttribute('autocomplete', AUTOFILL[input.name]);
      if (NAMES[input.name]) input.setAttribute('autocapitalize', 'words');
      if (input.name === 'email') {
        input.setAttribute('autocapitalize', 'off');
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('spellcheck', 'false');
      }
    });
    watchLookup();
  }
  var style = document.createElement('style');
  // Two classes: the form plugin resets margin and padding on every div inside it (.vm-reset div).
  style.textContent =
    '.vmform .slc-fix{margin:6px 0 4px;padding:10px 12px;border:1px solid #e0b25a;border-radius:8px;background:#fff8e8;' +
    'color:#3d2c05;font-size:15px;line-height:1.4;text-align:left}' +
    '.vmform .slc-fix button{display:block;margin-top:8px;padding:10px 16px;border:0;border-radius:8px;background:#1f7a2c;' +
    'color:#fff;font-family:inherit;font-size:15px;font-weight:600;line-height:1.2;cursor:pointer}';
  document.head.appendChild(style);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
  window.addEventListener('load', setup);
})();

/* Copied from simplelifecover.com (slc-form-help-v1.js, 2 Dec 2026) for the IP reference-style test page: phone field name telephone_1 added, button colour changed, logic unchanged. */
