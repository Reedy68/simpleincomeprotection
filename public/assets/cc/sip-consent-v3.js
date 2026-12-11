/* Simple Income Protection: consent config (CookieConsent v3 + Google Consent Mode v2).
   Replaces the Complianz plugin. Self-hosted, no third party. Same design as simplelifecover.com.
   - The Consent Mode v2 default (all denied) is set in <head> before GTM loads; this file flips it on consent.
   - Each first consent / change is POSTed to /consent-log for the audit trail (Workers Logs). */
(function () {
  var POLICY_VERSION = "1.0";

  function gtagUpdate(cats) {
    if (typeof gtag !== "function") return;
    var analytics = cats.indexOf("analytics") !== -1 ? "granted" : "denied";
    var marketing = cats.indexOf("marketing") !== -1 ? "granted" : "denied";
    gtag("consent", "update", {
      analytics_storage: analytics,
      ad_storage: marketing,
      ad_user_data: marketing,
      ad_personalization: marketing,
    });
  }

  function logConsent(cookie, kind) {
    try {
      fetch("/consent-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          ts: new Date().toISOString(),
          event: kind,
          consentId: cookie && cookie.consentId,
          revision: cookie && cookie.revision,
          categories: (cookie && cookie.categories) || [],
          policyVersion: POLICY_VERSION,
          url: location.pathname,
        }),
      });
    } catch (e) {}
  }

  if (typeof CookieConsent === "undefined") return;

  CookieConsent.run({
    guiOptions: {
      consentModal: { layout: "bar inline", position: "bottom", flipButtons: false, equalWeightButtons: true },
      preferencesModal: { layout: "box", position: "right", flipButtons: false, equalWeightButtons: true },
    },
    categories: {
      necessary: { readOnly: true, enabled: true },
      functional: {},
      analytics: {},
      marketing: {},
    },
    onFirstConsent: function (p) { gtagUpdate(p.cookie.categories); logConsent(p.cookie, "first_consent"); },
    onConsent: function (p) { gtagUpdate(p.cookie.categories); },
    onChange: function (p) { gtagUpdate(p.cookie.categories); logConsent(p.cookie, "change"); },
    language: {
      default: "en",
      translations: {
        en: {
          consentModal: {
            title: "Your privacy matters",
            description:
              'We use essential cookies to make this website work. With your permission, we also use cookies to improve our website and measure advertising performance. <a href="/cookie-policy/">Cookie Policy</a>',
            acceptAllBtn: "Accept all",
            acceptNecessaryBtn: "Reject all",
            showPreferencesBtn: "Settings",
          },
          preferencesModal: {
            title: "Manage cookie preferences",
            acceptAllBtn: "Accept all",
            acceptNecessaryBtn: "Reject non-essential",
            savePreferencesBtn: "Save preferences",
            closeIconLabel: "Close",
            sections: [
              { title: "Your privacy choices", description: "Choose which categories of cookies you allow. Necessary cookies are always on because the site cannot work without them." },
              { title: "Strictly necessary", description: "Required for the website and the form to function. Always active.", linkedCategory: "necessary" },
              { title: "Functional", description: "Remember your choices and preferences to improve your experience.", linkedCategory: "functional" },
              { title: "Analytics", description: "Help us understand how visitors use the site so we can improve it.", linkedCategory: "analytics" },
              { title: "Marketing", description: "Used to measure and improve our advertising, including Google Ads conversion tracking.", linkedCategory: "marketing" },
              { title: "More information", description: 'See our <a href="/cookie-policy/">Cookie Policy</a> and <a href="/privacy-policy/">Privacy Policy</a>.' },
            ],
          },
        },
      },
    },
  });
})();

/* Cookie bar layout (owner, 11 Dec 2026): white bar at the bottom, green Accept all,
   white Reject all, Settings link, the three on one row on phones. Overrides earlier bar styles. */
(function () {
  var s = document.createElement("style");
  s.textContent = "html body #cc-main#cc-main .cm.cm--bar{position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#fff!important;color:#0b1b36!important;box-shadow:0 -4px 18px rgba(11,27,54,.18)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;transform:none!important}html body #cc-main#cc-main .cm.cm--bar .cm__body{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;gap:24px!important;width:100%!important;max-width:1200px!important;margin:0 auto!important;padding:12px 20px!important;box-sizing:border-box!important;background:transparent!important}html body #cc-main#cc-main .cm.cm--bar .cm__texts{display:flex!important;flex-direction:row!important;align-items:center!important;flex:1 1 auto!important;gap:18px!important;padding:0!important;margin:0!important;min-width:0!important;max-height:none!important;overflow:visible!important}html body #cc-main#cc-main .cm.cm--bar .cm__title{display:block!important;flex:0 0 auto!important;margin:0!important;padding:6px 18px 6px 0!important;border-right:1px solid #d9dde5!important;font-size:15px!important;line-height:1.25!important;font-weight:700!important;color:#0b1b36!important;white-space:nowrap!important}html body #cc-main#cc-main .cm.cm--bar .cm__desc{display:block!important;flex:1 1 auto!important;margin:0!important;padding:0!important;font-size:13px!important;line-height:1.4!important;font-weight:400!important;color:#2b3648!important;max-height:none!important;overflow:visible!important}html body #cc-main#cc-main .cm.cm--bar .cm__desc a{color:#2b3648!important;text-decoration:underline!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;flex:0 0 auto!important;gap:12px!important;width:auto!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important}html body #cc-main#cc-main .cm.cm--bar .cm__btn-group{display:contents!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;width:auto!important;min-width:112px!important;height:40px!important;min-height:40px!important;margin:0!important;padding:0 18px!important;border-radius:6px!important;font-size:14px!important;font-weight:700!important;line-height:1!important;white-space:nowrap!important;box-sizing:border-box!important;text-decoration:none!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn[data-role=all]{background:#237a2e!important;border:1px solid #237a2e!important;color:#fff!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn[data-role=all]:hover{background:#1b6325!important;border-color:#1b6325!important;color:#fff!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn[data-role=necessary]{background:#fff!important;border:1px solid #6b7486!important;color:#0b1b36!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn[data-role=necessary]:hover{background:#f1f3f6!important;color:#0b1b36!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn[data-role=show]{min-width:0!important;padding:0 6px!important;background:#fff!important;border:1px solid transparent!important;color:#0b1b36!important;text-decoration:underline!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn:focus-visible{outline:3px solid #1a73e8!important;outline-offset:2px!important}@media (max-width:760px){html body #cc-main#cc-main .cm.cm--bar .cm__body{flex-direction:column!important;align-items:stretch!important;gap:10px!important;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px))!important}html body #cc-main#cc-main .cm.cm--bar .cm__texts{flex-direction:column!important;align-items:flex-start!important;gap:3px!important}html body #cc-main#cc-main .cm.cm--bar .cm__title{padding:0!important;border:0!important;font-size:15px!important}html body #cc-main#cc-main .cm.cm--bar .cm__desc{font-size:12px!important;line-height:1.35!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns{width:100%!important;gap:10px!important;justify-content:space-between!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn{flex:1 1 0!important;min-width:0!important;padding:0 8px!important;font-size:13px!important}html body #cc-main#cc-main .cm.cm--bar .cm__btns .cm__btn[data-role=show]{flex:0 1 auto!important;padding:0 8px!important}}";
  document.head.appendChild(s);
})();
