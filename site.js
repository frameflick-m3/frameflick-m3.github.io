// Fills buttons and ad slots from config.js. You don't need to edit this file.
(function () {
  var c = window.SITE_CONFIG || {};

  // Download buttons
  document.querySelectorAll("[data-apk]").forEach(function (a) {
    if (c.apkUrl) { a.href = c.apkUrl; a.removeAttribute("aria-disabled"); }
    else {
      // No download yet: show "Coming soon" and remove the link entirely.
      a.removeAttribute("href"); a.removeAttribute("download");
      a.setAttribute("aria-disabled", "true");
      a.textContent = "⏳ Download coming soon";
    }
  });
  if (!c.apkUrl) {
    document.querySelectorAll(".steps").forEach(function (el) { el.remove(); });
    document.querySelectorAll("[data-download-note]").forEach(function (el) {
      el.textContent = "Sam Video Editor is almost ready. Check back soon for the free download.";
    });
  }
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

  // Screenshots gallery
  var shotsBox = document.getElementById("shots");
  if (shotsBox) {
    var list = c.screenshots || [];
    if (!list.length) {
      document.getElementById("screens").remove();
      var navShots = document.querySelector('nav a[href="#screens"]');
      if (navShots) navShots.parentNode.remove();
    } else {
      list.forEach(function (s) {
        var fig = document.createElement("figure");
        var img = document.createElement("img");
        img.src = s.file; img.alt = s.caption || "App screenshot"; img.loading = "lazy";
        img.addEventListener("click", function () { window.open(s.file, "_blank"); });
        fig.appendChild(img);
        if (s.caption) {
          var cap = document.createElement("figcaption");
          cap.textContent = s.caption;
          fig.appendChild(cap);
        }
        shotsBox.appendChild(fig);
      });
    }
  }

  // Reviews
  var revBox = document.getElementById("review-list");
  if (revBox) {
    var write = document.getElementById("write-review");
    if (c.githubRepo && write) {
      write.href = "https://github.com/" + c.githubRepo + "/issues/new?labels=&title=" +
        encodeURIComponent("Review: ") + "&body=" +
        encodeURIComponent("Rating (1-5): 5\n\nYour name (shown on the website): \n\nYour review:\n");
    } else if (write) { write.remove(); }

    var shown = 0;
    function addReview(r) {
      var card = document.createElement("div");
      card.className = "review";
      var stars = Math.max(1, Math.min(5, parseInt(r.stars, 10) || 5));
      var st = document.createElement("div");
      st.className = "stars";
      st.textContent = "★★★★★".slice(0, stars) + "☆☆☆☆☆".slice(0, 5 - stars);
      st.setAttribute("aria-label", stars + " out of 5 stars");
      var p = document.createElement("p");
      p.textContent = "“" + r.text + "”";
      var who = document.createElement("div");
      who.className = "who";
      who.textContent = (r.name || "Anonymous") + (r.date ? " · " + r.date : "");
      card.appendChild(st); card.appendChild(p); card.appendChild(who);
      revBox.appendChild(card);
      shown++;
      var empty = document.getElementById("no-reviews");
      if (empty) empty.remove();
    }
    (c.reviews || []).forEach(addReview);
    if (!shown) {
      revBox.innerHTML = '<p id="no-reviews" class="no-reviews">No reviews yet. Tried the app? Be the first to write one.</p>';
    }

    // Approved reviews: GitHub issues the owner labelled "review".
    if (c.githubRepo && window.fetch) {
      fetch("https://api.github.com/repos/" + c.githubRepo + "/issues?labels=review&state=all&per_page=30")
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (issues) {
          issues.forEach(function (i) {
            var body = i.body || "";
            var rating = (body.match(/Rating[^0-9]*([1-5])/i) || [])[1];
            var name = ((body.match(/Your name[^:]*:[ \t]*([^\n]*)/i) || [])[1] || "").trim();
            var text = (body.split(/Your review:\s*/i)[1] || "").trim();
            if (!text) return;
            if (text.length > 400) text = text.slice(0, 400) + "…";
            addReview({
              name: name || i.user.login,
              stars: rating || 5,
              text: text,
              date: (i.created_at || "").slice(0, 7)
            });
          });
        })
        .catch(function () {});
    }
  }

  // Contact email on privacy page
  document.querySelectorAll("[data-contact]").forEach(function (el) {
    if (c.contactEmail) { el.innerHTML = 'Contact: <a href="mailto:' + c.contactEmail + '">' + c.contactEmail + "</a>"; }
    else el.remove();
  });
})();
