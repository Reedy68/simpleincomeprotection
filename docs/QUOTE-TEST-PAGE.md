# Reference-style test page: /quote-test/

A hidden test page that copies the layout and flow of a competitor's quote page (not its assets or wording), built from our own form, footer, logo and wording. Not linked from the site, not in the sitemap, `noindex,nofollow` (meta tag and `X-Robots-Tag` in `public/_headers`).

- Rebuild: `node tools/build-quote-test.mjs` (reads `public/income-protection/get-quote/index.html` and `public/assets/js/vmcfg-d631f62568.js`; writes `public/quote-test/`, `public/quote-test/thank-you/`, `public/quote-test/thank-you-2/`, `public/assets/js/vmcfg-qt1.js`). `public/assets/css/qt1.css` and `public/assets/js/qt1.js` are hand-written.
- Flow: step 1 is the page's own start card; the form's five steps are steps 2 to 6 (employment tap; cover amount and term; date of birth and address; name; phone and email). One progress bar and one "Step n of 6" count for the page; the form's own bar is hidden.
- Same form 275 and campaign 374 (hash 28F4F, site 2160), same disclaimer and certificate settings. Fields only regrouped.
- Always TEST leads: `src/worker.js` sends `is_test=1` for any post from `/quote-test/` unless the Worker variable `QT_LIVE` is `"1"` (not set).
- Own thank-you addresses: VM's reply names `/thank-you/` and `/thank-you-2/` (set at VM for the site); for posts from `/quote-test/` the Worker rewrites the redirect to `/quote-test/thank-you/` and `/quote-test/thank-you-2/`.
- No Google Tag Manager on these pages and the form's Google event is renamed `qt_form_submit_success`, so no tag on the live site can fire from them. The cookie banner is the site's normal one.
- Change `SHOW_INSURER_LOGOS` in the generator only if the owner confirms the right to show insurer logos.
- Browser cache: scripts are cached for a day, so give a changed `vmcfg-qt1.js`, `qt1.js` or `qt1.css` a new file name (and update the generator) before it goes live.

## Version 2 (2 Dec 2026, owner request: same step sequence as the reference, keep Life's helpers)
- Journey: gate (step 1) > employment (Self-employed first, Employed pre-selected, Continue used, no auto-advance) > cover amount + term > date of birth + postcode/house box (auto address) > name > phone + email > submit. "Step n of 6" with six pills, Back button on steps 2 onward.
- Added from Life (copied, colours and test label changed): `sip-address-auto-v1.js` (two-box postcode + house number/name, picks the address) and `sip-form-help-v1.js` (email "Did you mean?", phone/postcode tidy; `telephone_1` added for IP).
- Insurer logos: the site's own four images in a row above the heading.
- Our form fields, labels, consent wording, VM ids and disclaimer unchanged. Test leads only, own thank-you, no GTM.
- Tested locally with a stubbed address lookup and the mock broker: full run ends on /quote-test/thank-you/.
