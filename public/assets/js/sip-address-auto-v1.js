/* "No lookup" address step (owner, 1 Dec 2026). The person types a postcode and house number or name; the form's own
   address lookup runs by itself. One match: "Is this your address?". Several: a short list. No match or no reply: they
   type the first line themselves. The same fields are sent to the buyer as before (postcode, address_line_1).
   The buyer's plugin files are not edited: this drives the plugin's own lookup object. If anything it needs is missing,
   it does nothing and the page keeps the normal Find Address button. Load on a page to switch it on for that page. */
(function () {
  'use strict';

  /* ---------- matching ---------- */
  function norm(s) {
    return String(s).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  var FILLER = { the: 1, house: 1, cottage: 1, flat: 1 };

  // Indexes of the address lines that fit what was typed, best first. A line fits when it holds every typed word.
  // If none does, a looser try is made and the result is marked .loose: the person must then tap the one they mean.
  function match(lines, typed) {
    var q = norm(typed);
    if (!q) return [];
    function fits(words, partWords) {
      var out = [];
      lines.forEach(function (line, i) {
        var l = ' ' + norm(line) + ' ';
        if (words.every(function (w) { return l.indexOf(' ' + w + (partWords ? '' : ' ')) !== -1; })) {
          out.push({ i: i, first: l.indexOf(' ' + words.join(' ') + ' ') === 0 ? 0 : 1 });
        }
      });
      return out.sort(function (a, b) { return a.first - b.first || a.i - b.i; }).map(function (m) { return m.i; });
    }
    var words = q.split(' '), found = fits(words);
    if (found.length) return found;
    if (/^\d+[a-z]?$/.test(words[0])) {
      // "12 High St" against "12 High Street": the number on its own
      if (words.length > 1) found = fits([words[0]]);
    } else {
      // "Rose House" against "Rose Cottage"; "Quince" against "Quinces"
      var names = words.filter(function (w) { return !FILLER[w]; });
      if (names.length && names.length < words.length) found = fits(names);
      if (!found.length && names.length && names.every(function (w) { return w.length >= 4; })) found = fits(names, true);
    }
    if (found.length) found.loose = true;
    return found;
  }

  var core = { match: match };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return; }

  /* ---------- page ---------- */
  var LOOKUP = '/AddressCapture/GetFullAddress';
  var WAIT_MS = 8000, PAUSE_MS = 700, MAX_CHOICES = 6;
  var PC = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function start($, input) {
    var api = $(input).data('validate_object');
    // the plugin object, with manual entry switched on for this page: anything missing means leave the page alone
    if (!api || !api.findAddresses || !api.address_field || !api.manually_button || !api.manually_button.length) return;
    var form = input.closest('form'), field = input.closest('.vmform-field'), select = api.address_select[0];
    var addressField = api.address_field[0];
    if (!form || !field || !select || select.tagName !== 'SELECT') return;

    var state = 'idle';     // idle | looking | results | choose | list | picked | manual
    var looked = '', xhr = null, timer = null, pause = null, answered = false, prefill = '';

    var wrap = el('div', 'slc-auto');
    var label = el('label', 'slc-auto-label', 'House number or name');
    var house = el('input', 'slc-auto-house');   // no name attribute: never sent with the form
    house.type = 'text';
    house.id = 'slc-auto-house';
    house.maxLength = 60;
    house.placeholder = 'House no. or name';
    house.setAttribute('autocomplete', 'address-line1');
    house.setAttribute('autocapitalize', 'words');
    house.setAttribute('autocorrect', 'off');
    house.setAttribute('spellcheck', 'false');
    label.htmlFor = house.id;
    var panel = el('div', 'slc-auto-panel');
    panel.setAttribute('role', 'status');
    wrap.appendChild(label);
    wrap.appendChild(house);

    // one row: the postcode field, then the house box. The house box stays outside the field: the plugin checks every
    // box inside a field and stops on one it doesn't know. The field's heading is repeated above the pair.
    var pair = el('div', 'slc-pair');
    var title = field.querySelector('.vmform-label');
    if (title) {
      var head = title.cloneNode(true);
      head.classList.add('slc-pair-head');
      head.setAttribute('aria-hidden', 'true');
      field.parentNode.insertBefore(head, field);
      // the plugin hides the postcode field once an address is picked from its list: the heading goes with it
      if (window.ResizeObserver) {
        new ResizeObserver(function () { head.style.display = field.offsetHeight ? '' : 'none'; }).observe(field);
      }
    }
    field.parentNode.insertBefore(pair, field);
    pair.appendChild(field);
    pair.appendChild(wrap);
    pair.parentNode.insertBefore(panel, pair.nextSibling);
    function solo(on) { pair.classList.toggle('slc-solo', on); }

    // as wide as the date of birth boxes above
    var guide = form.querySelector('.vmform-field-key-dob');
    if (guide && window.ResizeObserver) {
      new ResizeObserver(function () {
        if (!guide.offsetWidth) return;
        pair.style.maxWidth = panel.style.maxWidth = guide.offsetWidth + 'px';
      }).observe(guide);
    }

    form.setAttribute('data-slc-auto', '1');
    addressField.classList.add('slc-auto-off');
    keepChecked();

    // the plugin does not check a field it has hidden itself, so leave ours to our own class
    function keepChecked() {
      addressField.classList.remove('vmform-rule-hidden');
      // the plugin's check stops with an error on a drop-down that has no entries at all
      if (!select.options.length) {
        var blank = el('option');
        blank.value = '';
        blank.setAttribute('data-slc-blank', '1');
        select.appendChild(blank);
      }
    }
    function dropBlank() {
      var blank = select.querySelector('option[data-slc-blank]');
      if (blank && select.options.length > 1) select.removeChild(blank);
    }
    function resize() { $(form).trigger('update_rows').trigger('set-height'); }
    function showAddressField(on) {
      addressField.classList.toggle('slc-auto-off', !on);
      // the plugin may have hidden the field itself (for example after leaving manual entry)
      if (!on) return;
      addressField.classList.remove('vmform-rule-hidden');
      var title = addressField.querySelector('.vmform-label-text');
      if (title && !title.textContent.trim()) title.textContent = 'Your address';
    }
    function postcode() {
      var v = input.value.trim().toUpperCase().replace(/\s+/g, '');
      return PC.test(v) ? v.slice(0, -3) + ' ' + v.slice(-3) : '';
    }
    function options() {
      return Array.prototype.filter.call(select.options, function (o) { return o.value !== ''; });
    }
    function clearError() {
      [field, addressField].forEach(function (f) { $(f).find('.vmform-error').hide(); });
    }
    function say(text, buttons, extra) {
      panel.textContent = '';
      if (text) {
        var box = el('div', 'slc-auto-box');
        box.appendChild(el('div', 'slc-auto-text', text));
        if (extra) box.appendChild(el('div', 'slc-auto-address', extra));
        (buttons || []).forEach(function (b) {
          var node = el('button', 'slc-auto-btn' + (b.main ? ' slc-auto-main' : ''), b.label);
          node.type = 'button';
          // keeps the button still under the finger until the tap lands
          node.addEventListener('mousedown', function (e) { e.preventDefault(); });
          node.addEventListener('click', function () { b.run(); putKeyboardAway(); if (b.then) b.then(); });
          box.appendChild(node);
        });
        panel.appendChild(box);
      }
      resize();
      if (text && buttons && buttons.length) setTimeout(reveal, 60);
    }

    var leaving = false;
    function putKeyboardAway() {
      var a = document.activeElement;
      if (!a || !/^(INPUT|TEXTAREA)$/.test(a.tagName) || !form.contains(a)) return;
      clearTimeout(pause);
      leaving = true;      // leaving the box this way must not start a new match
      a.blur();
      leaving = false;
    }
    // on a phone the keyboard can cover the answer: move the page up so the button shows, keeping the box in view
    function reveal() {
      var view = window.visualViewport, a = document.activeElement;
      if (!view || (a !== house && a !== input)) return;
      var button = panel.querySelector('.slc-auto-main') || panel.querySelector('.slc-auto-btn');
      if (!button) return;
      var over = button.getBoundingClientRect().bottom + 12 - (view.offsetTop + view.height);
      var room = a.getBoundingClientRect().top - view.offsetTop - 8;
      if (over > 0 && room > 0) window.scrollBy(0, Math.min(over, room));
    }
    // the date of birth boxes start filled in: only a year the person has chosen counts
    function dateChosen() {
      var year = form.querySelector('[name="dob-date-3-y"]');
      return !year || !!year.slcChosen;
    }
    function moveOn() {
      var step = field.closest('.vmform-step');
      if (!step || !step.classList.contains('vmform-step-active')) return;
      var next = form.querySelector('.vmform-button-next');
      if (next) $(next).trigger('mousedown');   // the form's Continue acts on the press, not the click
    }
    // Yes, or a tap on one address: confirm it, and carry on if the rest of the screen is done
    function choice(label, option, main) {
      var onward = dateChosen();
      return { label: label + (onward && main ? ', continue' : ''), main: main,
        run: function () { pick(option); confirmed(option); },
        then: function () { if (dateChosen()) setTimeout(moveOn, 120); } };
    }

    function manual() {
      if (state === 'manual') return;
      state = 'manual';
      clearError();
      showAddressField(true);
      api.manually_button.first().trigger('click');
      fillTyped();
      say('We couldn’t find that address. Please type the first line of it below.');
    }

    // the typed address line starts as whatever is in the house box, and follows it until the person edits it
    function fillTyped() {
      var typed = $(addressField).find('.vmform-address-input-manually');
      if (typed.length && (!typed.val() || typed.val() === prefill)) { prefill = house.value.trim(); typed.val(prefill); }
    }
    // the house box changed: match again, even after "not found", as long as the lookup returned addresses
    function houseChanged() {
      if (state === 'manual') {
        if (!answered) { fillTyped(); return; }
        leaveManual();
        keepChecked();
        state = 'results';
        say('');
      }
      if (looked) compare(); else lookUp();
    }

    function leaveManual() {
      if (api.manually) api.manually_cancel_button.first().trigger('click');
      api.manually = false;
    }

    function reset() {
      clearTimeout(timer);
      var old = xhr;
      xhr = null;
      if (old) old.abort();
      leaveManual();
      state = 'idle';
      looked = '';
      answered = false;
      prefill = '';
      solo(false);
      api.finded = false;
      select.value = '';
      showAddressField(false);
      keepChecked();
      say('');
    }

    function lookUp() {
      var pc = postcode();
      if (!pc || pc === looked) return;
      reset();
      looked = pc;
      state = 'looking';
      input.value = pc;
      if (house.value.trim()) say('Finding your address…');
      api.findAddresses(pc);
      keepChecked();
    }

    function pick(option) {
      select.value = option.value;
      var pc = option.getAttribute('data-postcode');
      if (pc) { input.value = pc; looked = postcode(); }
      clearError();
    }
    function confirmed(option) {
      state = 'picked';
      showAddressField(false);
      say('Your address', [{ label: 'Change', run: fullList }], option.textContent);
    }
    function fullList() {
      state = 'list';
      select.value = '';
      showAddressField(true);
      say('Choose your address from the list.', [{ label: 'My address isn’t listed', run: manual }]);
    }

    // compare what was typed with what the lookup returned
    function compare() {
      if (state === 'idle' || state === 'looking' || state === 'manual') return;
      var list = options(), typed = house.value.trim();
      select.value = '';
      showAddressField(false);
      if (!typed) { state = 'results'; say(''); return; }
      var found = match(list.map(function (o) { return o.textContent; }), typed);
      if (!found.length) { manual(); return; }
      clearError();
      if (found.length === 1 && !found.loose) {
        // filled in straight away, so pressing Continue counts as Yes
        var only = list[found[0]];
        state = 'picked';
        pick(only);
        say('Is this your address?', [
          choice('Yes', only, true),
          { label: 'No, show list', run: fullList }
        ], only.textContent);
        return;
      }
      if (found.length > MAX_CHOICES) { fullList(); return; }
      state = 'choose';
      var buttons = found.map(function (i) { return choice(list[i].textContent, list[i]); });
      buttons.push({ label: 'None of these, show all', run: fullList });
      say('Which is your address?', buttons);
    }

    /* the lookup's own request: our timeout, and what to do with the answer */
    function isLookup(s) { return s && String(s.url).indexOf(LOOKUP) !== -1; }
    $(document)
      .ajaxSend(function (e, req, s) {
        if (!isLookup(s)) return;
        xhr = req;
        clearTimeout(timer);
        timer = setTimeout(function () { req.abort(); }, WAIT_MS);
      })
      .ajaxSuccess(function (e, req, s, data) {
        if (!isLookup(s) || req !== xhr) return;
        clearTimeout(timer);
        xhr = null;
        dropBlank();
        if (!data || !data.Status || !data.Status.Success || !options().length) { manual(); return; }
        state = 'results';
        answered = true;
        compare();
      })
      .ajaxError(function (e, req, s) {
        if (!isLookup(s) || req !== xhr) return;
        clearTimeout(timer);
        xhr = null;
        api.find_button.text(api.find_button_label);
        manual();
      });

    /* the form's own step check: keep any address message where the person can see it */
    var check = api.validate;
    api.validate = function (status) {
      if (api.manually || select.value || state === 'list') return check.call(api, status);
      var errors = status && status.field_errors;
      if (status && status.status === 'error' && errors && typeof errors[api.address_key] !== 'undefined') {
        var message = !postcode() ? 'Please enter your postcode.'
          : !house.value.trim() ? 'Please add your house number or name.'
            : state === 'choose' ? 'Please choose your address.'
              : 'One moment, we’re finding your address.';
        var moved = {};
        moved[api.postcode_key] = message;
        lookUp();
        return { status: 'error', error_code: 'data_incomplete', message: message, field_errors: moved, error_source: 'address_lookup' };
      }
      return status;
    };

    input.addEventListener('input', function () {
      clearTimeout(pause);
      if (looked && postcode() !== looked) reset();
      if (postcode()) pause = setTimeout(lookUp, PAUSE_MS);
    });
    input.addEventListener('change', function () { setTimeout(lookUp, 0); });
    house.addEventListener('input', function () {
      clearTimeout(pause);
      pause = setTimeout(houseChanged, PAUSE_MS);
    });
    form.addEventListener('change', function (e) {
      if (e.target && /^dob-date-3-/.test(e.target.name)) form.querySelector('[name="dob-date-3-y"]').slcChosen =
        form.querySelector('[name="dob-date-3-y"]').slcChosen || e.target.name === 'dob-date-3-y';
    }, true);
    house.addEventListener('change', function () {
      if (leaving) return;
      clearTimeout(pause);
      if (state === 'picked' || state === 'list') return;
      houseChanged();
    });
    house.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      house.blur();
    });
    // an address picked from the full list is handled by the plugin itself
    $(select).on('change', function () { if (select.value) { state = 'picked'; say(''); solo(true); } });
    // the plugin's own "Change address" link brings the postcode box back
    $(addressField).on('click', '.vmform-address-change-link', function () { reset(); });
    if (postcode()) lookUp();
    resize();
  }

  // outweighs the page's own form styles
  var HI = 'html body [id^="vmform-wrapper-"]:not(#_):not(#_a) .vmform';
  var style = document.createElement('style');
  style.textContent =
    // two classes or more: the form plugin resets margin and padding on every div inside it
    '.vmform[data-slc-auto] .vmform-address-find,.vmform[data-slc-auto] .vmform-address-manually{display:none!important}' +
    '.vmform .vmform-field.slc-auto-off{display:none!important}' +
    '.vmform .slc-auto{box-sizing:border-box;flex:1 1 auto;min-width:0;margin:0 0 0 -1px;padding:0;text-align:center}' +
    '.vmform .slc-pair{display:flex;align-items:flex-start;clear:both;box-sizing:border-box;width:100%;max-width:510px;' +
    'margin:0 auto 6px;padding:0}' +
    '.vmform .slc-auto-panel{box-sizing:border-box;clear:both;width:100%;max-width:510px;margin:0 auto;padding:0;text-align:center}' +
    HI + ' .slc-pair>.vmform-field{float:none!important;flex:0 0 45%;width:45%!important;max-width:45%!important;' +
    'min-width:0!important;margin:0!important;padding:0!important}' +
    HI + ' .slc-pair>.vmform-field .vmform-label{position:absolute!important;width:1px!important;height:1px!important;' +
    'overflow:hidden!important;clip:rect(0 0 0 0)!important}' +
    HI + ' .slc-pair>.vmform-field .vmform-control,' + HI + ' .slc-pair>.vmform-field .vmform-input-wrap{margin:0!important;padding:0!important}' +
    HI + ' .slc-pair input.vmform-input,' + HI + ' .slc-pair input.slc-auto-house{box-sizing:border-box!important;width:100%!important;' +
    'max-width:100%!important;height:60px!important;min-height:60px!important;margin:0!important;font-size:17px!important;border:1px solid #1f6f5c!important;' +
    'text-align:left!important;padding-left:10px!important;padding-right:8px!important;text-overflow:ellipsis}' +
    HI + ' .slc-pair input.vmform-input{border-radius:14px 0 0 14px!important}' +
    HI + ' .slc-pair input.slc-auto-house{border-radius:0 14px 14px 0!important}' +
    HI + ' .slc-pair input:focus{position:relative;z-index:1}' +
    HI + ' .slc-pair-head .vmform-asterisk{color:#c60f13!important}' +
    // a form error under the postcode box runs the width of the whole row
    HI + ' .slc-pair>.vmform-field .vmform-error{width:222%!important;max-width:222%!important}' +
    HI + ' .slc-pair.slc-solo>.vmform-field{flex-basis:100%;width:100%!important;max-width:100%!important}' +
    HI + ' .slc-pair.slc-solo>.vmform-field .vmform-error{width:100%!important;max-width:100%!important}' +
    HI + ' .slc-pair.slc-solo input.vmform-input{border-radius:14px!important}' +
    '.vmform .slc-pair.slc-solo>.slc-auto{display:none}' +
    '.vmform .slc-auto-label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
    '.vmform input.slc-auto-house{box-sizing:border-box;width:100%;margin:0;padding:7px 10px;border:1px solid #1f6f5c;' +
    'border-radius:6px;background:#fff;color:#1f6f5c;font-family:inherit;font-size:17px;line-height:1.4;text-align:center}' +
    '.vmform .slc-auto-box{margin:10px 0 4px;padding:12px;border:1px solid #9fd1a8;border-radius:8px;background:#eef7f0;' +
    'color:#102B45;font-size:15px;line-height:1.4}' +
    '.vmform .slc-auto-address{margin:6px 0 0;font-weight:700;font-size:17px}' +
    '.vmform button.slc-auto-btn{display:block;box-sizing:border-box;width:100%;margin:8px 0 0;padding:11px 12px;' +
    'border:1px solid #2da13c;border-radius:8px;background:#fff;color:#1f7a2c;font-family:inherit;font-size:15px;' +
    'font-weight:600;line-height:1.3;cursor:pointer}' +
    '.vmform button.slc-auto-btn.slc-auto-main{background:#2da13c;color:#fff}' +
    '.slc-form-label{position:fixed;left:0;bottom:0;z-index:99999;background:#102B45;color:#fff;' +
    'font:700 11px/1 system-ui,sans-serif;padding:5px 8px;border-radius:0 6px 0 0;pointer-events:none}';
  document.head.appendChild(style);

  // our label for this form, shown on test visits only
  function tag() {
    var live = /^(www\.)?simpleincomeprotection\.co\.uk$/i.test(location.hostname);
    if (live && !/[?&]vmtest=1(&|$)/.test(location.search)) return;
    document.body.appendChild(el('div', 'slc-form-label', 'Form: IP quote test (automatic address)'));
  }

  var tries = 0;
  (function wait() {
    var $ = window.vmjQuery, input = document.querySelector('form.vmform input[name="postcode"]');
    if ($ && input && $(input).data('validate_object')) return start($, input);
    if (++tries < 50) setTimeout(wait, 200);
  })();
  if (document.body) tag(); else document.addEventListener('DOMContentLoaded', tag);
})();

/* Copied from simplelifecover.com (slc-address-auto-v1.js, 2 Dec 2026) for the IP reference-style test page: colours and test label changed, logic unchanged. */
