// Fills buttons and ad slots from config.js. You don't need to edit this file.
(function () {
  var c = window.SITE_CONFIG || {};

  // Download buttons
  document.querySelectorAll("[data-apk]").forEach(function (a) {
    if (c.apkUrl) { a.href = c.apkUrl; a.removeAttribute("aria-disabled"); }
    else { a.setAttribute("aria-disabled", "true"); a.title = "Download link coming soon"; }
  });
  document.querySelectorAll("[data-play]").forEach(function (a) {
    if (c.playStoreUrl) a.href = c.playStoreUrl; else a.remove();
  });
  document.querySelectorAll("[data-version]").forEach(function (el) { el.textContent = c.version || ""; });
  document.querySelectorAll("[data-minandroid]").forEach(function (el) { el.textContent = c.minAndroid || ""; });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Donation buttons
  function link(id, url) {
    var el = document.getElementById(id);
    if (!el) return;
    if (url) el.href = url; else el.remove();
  }
  link("d-bmc", c.buyMeACoffeeUrl);
  link("d-kofi", c.kofiUrl);
  link("d-paypal", c.paypalUrl);

  var upiBtn = document.getElementById("d-upi");
  var note = document.getElementById("upi-note");
  if (upiBtn) {
    if (!c.upiId) { upiBtn.remove(); }
    else {
      var isPhone = /Android|iPhone|iPad/i.test(navigator.userAgent);
      upiBtn.addEventListener("click", function (e) {
        e.preventDefault();
        if (isPhone) {
          window.location.href = "upi://pay?pa=" + encodeURIComponent(c.upiId) +
            "&pn=" + encodeURIComponent(c.upiName || "") + "&cu=INR";
        }
        if (navigator.clipboard) navigator.clipboard.writeText(c.upiId);
        if (note) note.textContent = "UPI ID: " + c.upiId + (navigator.clipboard ? " (copied)" : "");
      });
    }
  }
  var donateBtns = document.querySelector(".donate-btns");
  if (donateBtns && !donateBtns.children.length) {
    donateBtns.innerHTML = '<span class="upi-note">Donation links coming soon.</span>';
  }

  // Google AdSense
  var slots = { top: c.adSlotTop, middle: c.adSlotMiddle, bottom: c.adSlotBottom };
  if (c.adsenseClient) {
    // The AdSense script is normally already in each page's <head>; add it only if missing.
    if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
      var s = document.createElement("script");
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + c.adsenseClient;
      document.head.appendChild(s);
    }

    document.querySelectorAll(".ad[data-slot]").forEach(function (box) {
      var slot = slots[box.getAttribute("data-slot")];
      if (!slot) return;
      box.innerHTML =
        '<div class="ad-label">Advertisement</div>' +
        '<ins class="adsbygoogle" style="display:block" data-ad-client="' + c.adsenseClient +
        '" data-ad-slot="' + slot + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    });
  }

  // Contact email on privacy page
  document.querySelectorAll("[data-contact]").forEach(function (el) {
    if (c.contactEmail) { el.innerHTML = 'Contact: <a href="mailto:' + c.contactEmail + '">' + c.contactEmail + "</a>"; }
    else el.remove();
  });
})();
