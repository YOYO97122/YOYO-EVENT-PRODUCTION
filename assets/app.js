/* ==========================================================
   YOYO EVENT PRODUCTION — LOGIQUE DU SITE
   Tout le contenu vient de assets/config.js
   ========================================================== */
(function (root) {
  "use strict";
  var CFG = root.SITE_CONFIG;

  /* ------------------------------------------------------------
     1. FONCTIONS PURES (testables sans navigateur)
     ------------------------------------------------------------ */
  function clean(v) { return String(v == null ? "" : v).replace(/[ \t]+/g, " ").trim(); }

  function whatsappUrl(text, number) {
    var n = String(number || CFG.WHATSAPP_NUMBER).replace(/\D/g, "");
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(text);
  }

  function fmtDate(iso) {                        // "2027-03-12" -> "12/03/2027"
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? m[3] + "/" + m[2] + "/" + m[1] : "";
  }
  function fmtTime(t) {                          // "20:00" -> "20h00"
    var m = /^(\d{2}):(\d{2})$/.exec(t || "");
    return m ? m[1] + "h" + m[2] : "";
  }
  function fmtHours(start, end) {
    var s = fmtTime(start), e = fmtTime(end);
    if (s && e) return s + " → " + e;
    if (s) return "À partir de " + s;
    if (e) return "Jusqu'à " + e;
    return "Non précisé";
  }

  /* data : { name, phone, email, type, date, start, end, place, guests, prestations[], budget, msg } */
  function buildMessage(d, name) {
    var NA = "Non précisé";
    var prest = (d.prestations && d.prestations.length)
      ? d.prestations.map(function (p) { return "• " + p; }).join("\n") : "• " + NA;
    var lines = [
      "Bonjour " + (name || CFG.name) + ",",
      "",
      "Je souhaiterais avoir des informations concernant une prestation pour mon événement.",
      "",
      "👤 Nom : " + (clean(d.name) || NA),
      "📞 Téléphone : " + (clean(d.phone) || NA),
      "📧 Email : " + (clean(d.email) || NA),
      "🎉 Type d'événement : " + (clean(d.type) || NA),
      "📅 Date : " + (fmtDate(d.date) || NA),
      "🕐 Horaires : " + fmtHours(d.start, d.end),
      "📍 Lieu : " + (clean(d.place) || NA),
      "👥 Nombre d'invités : " + (clean(d.guests) || NA),
      "",
      "🎧 Prestations souhaitées :",
      prest,
      "",
      "💰 Budget indicatif :",
      clean(d.budget) || NA,
      "",
      "📝 Mon projet :",
      String(d.msg || "").replace(/\r\n/g, "\n").trim() || NA,
      "",
      "Merci !"
    ];
    return lines.join("\n");
  }

  function todayISO() {
    var t = new Date();
    return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  }

  /* Retourne { field: "message" } — vide si tout est valide */
  function validate(d, today) {
    var e = {};
    if (clean(d.name).length < 2) e.name = "Indiquez votre nom et prénom.";
    var digits = clean(d.phone).replace(/\D/g, "");
    if (!clean(d.phone)) e.phone = "Indiquez un numéro de téléphone.";
    else if (digits.length < 8 || digits.length > 15 || /[^\d+\s().-]/.test(clean(d.phone))) e.phone = "Ce numéro semble incorrect (ex : 06 90 00 00 00).";
    if (clean(d.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean(d.email))) e.email = "Cette adresse email semble incorrecte.";
    if (!clean(d.type)) e.type = "Choisissez un type d'événement.";
    if (!d.date) e.date = "Indiquez la date de l'événement.";
    else if (d.date < (today || todayISO())) e.date = "Cette date est déjà passée.";
    if (clean(d.place).length < 2) e.place = "Indiquez le lieu (commune, salle ou adresse).";
    if (clean(d.guests) && !(/^\d+$/.test(clean(d.guests)) && +d.guests >= 1 && +d.guests <= 5000)) e.guests = "Indiquez un nombre entre 1 et 5000.";
    if (!d.prestations || !d.prestations.length) e.prest = "Choisissez au moins une prestation.";
    return e;
  }

  root.YoyoCore = { buildMessage: buildMessage, validate: validate, whatsappUrl: whatsappUrl, fmtHours: fmtHours, fmtDate: fmtDate };
  if (typeof document === "undefined") return;         // fin pour les tests Node

  /* ------------------------------------------------------------
     2. OUTILS DOM
     ------------------------------------------------------------ */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hue = function (h) { return "--h1:" + h[0] + ";--h2:" + h[1]; };

  /* Affiche une vraie photo par-dessus le visuel de remplacement si le fichier existe */
  function mountImage(media, src, alt, eager) {
    if (!media || !src) return;
    var img = new Image();
    img.decoding = "async";
    img.alt = alt || "";
    img.loading = eager ? "eager" : "lazy";
    img.onload = function () { media.classList.add("has-img"); };
    img.onerror = function () { img.remove(); };      // fichier absent : on garde le visuel de remplacement
    media.insertBefore(img, media.firstChild);        // dans le DOM pour que le lazy-loading fonctionne
    img.src = src;
  }
  function media(cls, h, src, alt, label) {
    return '<div class="media scene ' + (cls || "") + '" style="' + hue(h) + '" data-src="' + esc(src || "") + '" data-alt="' + esc(alt || "") + '">' +
      (label === false ? "" : '<span class="ph">' + esc(label || "Photo à ajouter") + "</span>") + "</div>";
  }
  function hydrateMedia(scope) {
    $$(".media[data-src]", scope).forEach(function (m) {
      if (m.dataset.src) mountImage(m, m.dataset.src, m.dataset.alt);
      m.removeAttribute("data-src");
    });
  }
  var social = {
    ig: function () { return CFG.instagram ? "https://www.instagram.com/" + CFG.instagram.replace(/^@/, "") : ""; },
    tt: function () { return CFG.tiktok ? "https://www.tiktok.com/@" + CFG.tiktok.replace(/^@/, "") : ""; },
    fb: function () { return CFG.facebook || ""; }
  };
  /* Icônes de contact (SVG inline, pas de requête réseau) */
  var S = 'viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"';
  var ST = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    tel: '<svg ' + S + ' ' + ST + '><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    wa: '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16.02 3C8.83 3 3 8.83 3 16.02c0 2.3.6 4.55 1.74 6.53L3 29l6.62-1.7a13 13 0 0 0 6.4 1.64C23.2 28.94 29 23.1 29 15.93 29 8.78 23.2 3 16.02 3Zm0 23.7a10.7 10.7 0 0 1-5.46-1.5l-.39-.23-3.93 1 1.05-3.83-.26-.4a10.7 10.7 0 1 1 9 4.96Zm5.87-8c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.5-.16-.73.16-.21.32-.83 1.05-1.02 1.26-.19.21-.37.24-.7.08-.32-.16-1.36-.5-2.59-1.6a9.7 9.7 0 0 1-1.8-2.24c-.19-.32 0-.5.14-.66.14-.15.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.73-1.76-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.21 0-.56.08-.85.4-.29.32-1.1 1.08-1.1 2.63s1.13 3.05 1.29 3.26c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.76.24 1.45.2 2 .12.6-.09 1.9-.78 2.16-1.53.27-.75.27-1.39.19-1.53-.08-.13-.29-.21-.61-.37Z"/></svg>',
    mail: '<svg ' + S + ' ' + ST + '><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    ig: '<svg ' + S + ' ' + ST + '><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>',
    tt: '<svg ' + S + ' fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
    fb: '<svg ' + S + ' fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>'
  };
  var waGeneric = function () { return whatsappUrl(CFG.floatingMessage); };

  /* ------------------------------------------------------------
     3. CONTENU ISSU DE LA CONFIG
     ------------------------------------------------------------ */
  function renderStatic() {
    $$("[data-cfg]").forEach(function (n) { if (CFG[n.dataset.cfg]) n.textContent = CFG[n.dataset.cfg]; });
    $("#year").textContent = new Date().getFullYear();
    $("#waFloat").href = waGeneric();
    $("#waContact").href = waGeneric();

    /* logo */
    if (CFG.logo) {
      var lg = function (cls) { return '<img class="' + cls + '" src="' + esc(CFG.logo) + '" alt="' + esc(CFG.name) + '" width="323" height="121" decoding="async">'; };
      $(".logo").innerHTML = lg("logo__img");
      $(".footer__brand").innerHTML = lg("footer__logo");
    }

    /* bandeau */
    var words = ["DJ", "Sonorisation", "Éclairage", "Événementiel", CFG.city];
    var group = words.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("");
    $("#ticker").innerHTML = group + group + group + group;

    /* services */
    $("#servGrid").innerHTML = CFG.services.map(function (s) {
      return '<article class="card serv">' + media("", s.hue, s.image, s.title + " — YOYO EVENT PRODUCTION", "Photo " + s.title.toLowerCase() + " à ajouter") +
        '<div class="serv__body"><h3 class="serv__title">' + esc(s.title) + "</h3>" +
        '<p class="serv__text">' + esc(s.text) + "</p><ul class=\"serv__list\">" +
        s.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div></article>";
    }).join("");

    /* événements */
    $("#evtGrid").innerHTML = CFG.events.map(function (e) {
      return '<article class="card evt">' + media("", e.hue, e.image, e.title + " — animation DJ en " + CFG.city, false) +
        '<div class="evt__cap"><h3 class="evt__t">' + esc(e.title) + "</h3>" +
        '<a class="evt__go" href="#demande" data-type="' + esc(e.title) + '">Demander un devis</a></div></article>';
    }).join("");

    /* matériel */
    $("#matGrid").innerHTML = CFG.equipment.map(function (c) {
      return '<article class="card mat">' + media("", c.hue, c.image, "Matériel " + c.cat.toLowerCase() + " de YOYO EVENT PRODUCTION", "Photo matériel à ajouter") +
        '<div class="mat__body"><h3 class="mat__h">' + esc(c.cat) + "</h3>" +
        c.items.map(function (i) {
          var tbd = /^\[/.test(i.model);
          return '<div class="mat__row"><span>' + esc(i.name) + '</span><span class="' + (tbd ? "tbd" : "") + '">' + esc(i.model) + "</span></div>";
        }).join("") + "</div></article>";
    }).join("");

    /* étapes */
    $("#timeline").innerHTML = CFG.steps.map(function (s) {
      return '<li class="step"><span class="step__n" aria-hidden="true">' + esc(s.n) + '</span><h3 class="step__t">' + esc(s.title) + "</h3><p>" + esc(s.text) + "</p></li>";
    }).join("");

    /* avis */
    $("#revGrid").innerHTML = CFG.reviews.map(function (r) {
      var has = !!clean(r.text), n = Math.max(0, Math.min(5, r.stars || 5));
      var stars = "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
      var initial = has && r.name ? esc(r.name.charAt(0).toUpperCase()) : "?";
      return '<article class="card rev glass' + (has ? "" : " is-empty") + '"><div class="stars" role="img" aria-label="' + n + ' étoiles sur 5">' + stars + "</div>" +
        '<p class="rev__q">' + (has ? "« " + esc(r.text) + " »" : "[AJOUTER UN VRAI AVIS CLIENT]") + "</p>" +
        '<div class="rev__who"><span class="rev__av">' + (has && r.photo ? '<img src="' + esc(r.photo) + '" alt="" loading="lazy">' : initial) + "</span>" +
        "<div><strong>" + esc(has && r.name ? r.name : "[PRÉNOM]") + "</strong><small>" + esc(has && r.event ? r.event : "[TYPE D'ÉVÉNEMENT]") + "</small></div></div></article>";
    }).join("");

    /* zone */
    $("#zoneWhere").textContent = CFG.zoneText;
    $("#cities").innerHTML = CFG.citiesServed.length
      ? CFG.citiesServed.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("")
      : '<li class="tbd">[VILLES DESSERVIES À COMPLÉTER]</li>';
    if (CFG.mapEmbedUrl) $("#zoneMap").innerHTML = '<iframe src="' + esc(CFG.mapEmbedUrl) + '" title="Carte de la zone d\'intervention" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';
    else initMap($("#zoneMap"));

    /* contact + pied de page */
    var items = [
      { k: "tel", l: "Téléphone", v: CFG.phoneDisplay, h: "tel:" + CFG.phoneTel },
      { k: "wa", l: "WhatsApp", v: CFG.phoneDisplay, h: waGeneric(), ext: 1 },
      { k: "mail", l: "Email", v: CFG.email, h: "mailto:" + CFG.email },
      { k: "ig", l: "Instagram", v: "@" + CFG.instagram, h: social.ig(), ext: 1, on: CFG.instagram },
      { k: "tt", l: "TikTok", v: "@" + CFG.tiktok, h: social.tt(), ext: 1, on: CFG.tiktok },
      { k: "fb", l: "Facebook", v: "Ma page Facebook", h: social.fb(), ext: 1, on: CFG.facebook }
    ].filter(function (c) { return c.on === undefined || c.on; });
    $("#contactList").innerHTML = items.map(function (c) {
      return '<li><a class="glass" href="' + esc(c.h) + '"' + (c.ext ? ' target="_blank" rel="noopener"' : "") + '><span class="contact__i contact__i--' + c.k + '" aria-hidden="true">' + ICONS[c.k] + "</span><span><small>" + c.l + "</small><strong>" + esc(c.v) + "</strong></span></a></li>";
    }).join("");
    $("#footContact").innerHTML =
      '<li><a href="tel:' + esc(CFG.phoneTel) + '">' + esc(CFG.phoneDisplay) + '</a></li>' +
      '<li><a href="' + esc(waGeneric()) + '" target="_blank" rel="noopener">WhatsApp</a></li>' +
      '<li><a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + "</a></li><li>" + esc(CFG.zoneText) + "</li>";
    $("#footSocial").innerHTML = [["Instagram", social.ig()], ["TikTok", social.tt()], ["Facebook", social.fb()]]
      .filter(function (s) { return s[1]; })
      .map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + s[0] + "</a></li>"; }).join("");

    /* hero + à propos */
    var hero = $("#accueil");
    if (CFG.heroVideo) {
      var v = $("#heroVideo"); v.src = CFG.heroVideo; v.hidden = false; hero.classList.add("has-photo");
      if (!reduce) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
    }
    if (CFG.heroImage) {
      var im = new Image(); im.alt = ""; im.decoding = "async"; im.fetchPriority = "high";
      im.onload = function () { im.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover"; $(".scene--hero").insertBefore(im, $(".scene--hero").firstChild); hero.classList.add("has-photo"); };
      im.src = CFG.heroImage;
    }
    if (CFG.aboutPhoto) mountImage($("#aboutPhoto"), CFG.aboutPhoto, "Portrait de " + CFG.name, false);
    else { $(".about__photo").hidden = true; $(".about").classList.add("about--solo"); }

    /* données structurées */
    var ld = {
      "@context": "https://schema.org", "@type": "LocalBusiness", name: CFG.name, url: CFG.siteUrl,
      description: "DJ, sonorisation et éclairage événementiel en " + CFG.city + " : mariages, anniversaires, soirées privées et événements professionnels.",
      telephone: CFG.phoneTel, email: CFG.email, areaServed: { "@type": "AdministrativeArea", name: CFG.city },
      sameAs: [social.ig(), social.tt(), social.fb()].filter(Boolean),
      makesOffer: CFG.services.map(function (s) { return { "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, areaServed: CFG.city } }; })
    };
    if (CFG.heroImage) ld.image = new URL(CFG.heroImage, CFG.siteUrl).href;
    $("#ld-json").textContent = JSON.stringify(ld);
    var can = $('link[rel="canonical"]'); if (can) can.href = CFG.siteUrl + "/";
    var ogu = $('meta[property="og:url"]'); if (ogu) ogu.content = CFG.siteUrl + "/";
    if (CFG.heroImage) { var m = document.createElement("meta"); m.setAttribute("property", "og:image"); m.content = new URL(CFG.heroImage, CFG.siteUrl).href; document.head.appendChild(m); }
  }


  /* ------------------------------------------------------------
     3b. CARTE INTERACTIVE DE LA GUADELOUPE — 32 communes (données : assets/guadeloupe-map.js)
     Toucher une commune la pré-remplit dans le champ « Lieu » du formulaire.
     ------------------------------------------------------------ */
  function initMap(box) {
    var D = root.GUADELOUPE_MAP;
    if (!D) return;
    var W = D.w, H = D.h, svg = "", i;
    for (i = 1; i < 9; i++) svg += '<line class="grat" x1="' + i * 100 + '" y1="0" x2="' + i * 100 + '" y2="' + H + '"/>';
    for (i = 1; i < 7; i++) svg += '<line class="grat" x1="0" y1="' + i * 100 + '" x2="' + W + '" y2="' + i * 100 + '"/>';
    svg += '<path class="islet" d="' + D.decor + '"/><g class="coms">';
    D.communes.forEach(function (c, k) {
      svg += '<path class="com" data-i="' + k + '" d="' + c.d + '" fill-rule="evenodd" tabindex="0" role="button" aria-label="' + esc(c.n) + ' — choisir comme lieu de l\'événement"><title>' + esc(c.n) + "</title></path>";
    });
    svg += '</g><path class="coast" d="' + D.coast + '"/><g class="lbls">';
    D.communes.forEach(function (c, k) { svg += '<text class="clbl" data-i="' + k + '" x="' + c.x + '" y="' + c.y + '" text-anchor="middle" dominant-baseline="middle">' + esc(c.n) + "</text>"; });
    var bar = 91, bx = 18, by = H - 16;                         // échelle : 10 km
    svg += '</g><g class="scale"><path d="M' + bx + " " + (by - 8) + " V" + by + " H" + (bx + bar) + " V" + (by - 8) + '"/><text x="' + (bx + bar + 8) + '" y="' + by + '">10 km</text></g>';
    var opts = D.communes.map(function (c, k) { return [c.n, k]; }).sort(function (p, q) { return p[0].localeCompare(q[0], "fr"); })
      .map(function (p) { return '<option value="' + p[1] + '">' + esc(p[0]) + "</option>"; }).join("");
    box.innerHTML = '<div class="map__stage" style="aspect-ratio:' + W + "/" + H + '">' +
      '<svg class="map" viewBox="0 0 ' + W + " " + H + '" role="group" aria-label="Carte interactive de la Guadeloupe et de ses communes">' +
      '<defs><linearGradient id="landg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#161616"/></linearGradient></defs>' + svg + "</svg>" +
      '<div class="map__zoom"><button type="button" data-z="in" aria-label="Zoom avant">+</button><button type="button" data-z="out" aria-label="Zoom arrière">−</button><button type="button" data-z="reset" aria-label="Recentrer la carte">⤾</button></div></div>' +
      '<div class="map__panel" id="mapPanel"><div class="map__info" aria-live="polite"><p class="map__t">Guadeloupe et alentours</p><p class="map__s">Touchez une commune pour l\'ajouter à votre demande.</p></div>' +
      '<label class="sr" for="mapPick">Choisir une commune dans la liste</label><select id="mapPick" class="map__pick"><option value="">Ou choisissez dans la liste…</option>' + opts + "</select></div>";

    var el = $("svg.map", box), panel = $("#mapPanel", box), info = $(".map__info", panel), pick = $("#mapPick", box);
    var coms = $$(".com", box), lbls = $$(".clbl", box), sel = -1, moved = false;

    function select(k, zoom) {
      if (sel >= 0) { coms[sel].classList.remove("is-sel"); lbls[sel].classList.remove("is-sel"); }
      sel = k; coms[k].classList.add("is-sel"); lbls[k].classList.add("is-sel"); pick.value = k;
      var c = D.communes[k];
      info.innerHTML = '<p class="map__t">' + esc(c.n) + '</p><p class="map__s">' + esc(c.g) + '</p><button type="button" class="btn btn--glow btn--sm" id="mapGo">Événement ici ? Demander un devis</button>';
      $("#mapGo", panel).onclick = function () {
        var place = $("#f-place"); place.value = c.n; place.dispatchEvent(new Event("input", { bubbles: true }));
        $("#demande").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        $(".map__s", info).textContent = "✓ Lieu ajouté à votre demande : " + c.n;
      };
      if (zoom) { var w = Math.min(v.w, base.w / 2.2); go({ x: c.x - w / 2, y: c.y - (w * base.h / base.w) / 2, w: w, h: 0 }); }
    }
    coms.forEach(function (p, k) {
      p.addEventListener("click", function () { if (!moved) select(k, false); });
      p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(k, false); } });
      p.addEventListener("mouseenter", function () { lbls[k].classList.add("on"); });
      p.addEventListener("mouseleave", function () { lbls[k].classList.remove("on"); });
      p.addEventListener("focus", function () { lbls[k].classList.add("on"); });
      p.addEventListener("blur", function () { lbls[k].classList.remove("on"); });
    });
    pick.addEventListener("change", function () { if (pick.value !== "") select(+pick.value, true); });

    /* --- zoom + déplacement --- */
    var base = { x: 0, y: 0, w: W, h: H }, v = { x: 0, y: 0, w: W, h: H }, raf = 0;
    function clamp(o) {
      o.w = Math.max(base.w / 5, Math.min(base.w, o.w)); o.h = o.w * base.h / base.w;
      o.x = Math.max(0, Math.min(base.w - o.w, o.x)); o.y = Math.max(0, Math.min(base.h - o.h, o.y)); return o;
    }
    function apply() {
      el.setAttribute("viewBox", v.x.toFixed(1) + " " + v.y.toFixed(1) + " " + v.w.toFixed(1) + " " + v.h.toFixed(1));
      var px = el.getBoundingClientRect().width || 1, z = base.w / v.w;
      el.style.setProperty("--fs", (11 * v.w / px).toFixed(2) + "px");     // taille de texte constante à l'écran
      el.classList.toggle("is-zoomed", z > 1.05); el.classList.toggle("show-lbl", z >= 1.9);
    }
    function go(t) {
      var from = { x: v.x, y: v.y, w: v.w, h: v.h }, t0 = null; cancelAnimationFrame(raf);
      if (reduce) { v = clamp(t); apply(); return; }
      raf = requestAnimationFrame(function step(ts) {
        if (t0 === null) t0 = ts; var k = Math.min(1, (ts - t0) / 280), e = 1 - Math.pow(1 - k, 3);
        v = clamp({ x: from.x + (t.x - from.x) * e, y: from.y + (t.y - from.y) * e, w: from.w + (t.w - from.w) * e, h: 0 }); apply();
        if (k < 1) raf = requestAnimationFrame(step);
      });
    }
    $(".map__zoom", box).addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.z === "reset") return go({ x: 0, y: 0, w: base.w, h: base.h });
      var f = b.dataset.z === "in" ? 1 / 1.7 : 1.7, cx = v.x + v.w / 2, cy = v.y + v.h / 2, w = v.w * f;
      if (sel >= 0 && b.dataset.z === "in") { cx = D.communes[sel].x; cy = D.communes[sel].y; }
      go({ x: cx - w / 2, y: cy - (w * base.h / base.w) / 2, w: w, h: 0 });
    });
    var drag = null;
    el.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y, id: e.pointerId }; moved = false; });
    el.addEventListener("pointermove", function (e) {
      if (!drag || v.w >= base.w - 1) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; try { el.setPointerCapture(drag.id); } catch (_) {} }
      var k = v.w / el.getBoundingClientRect().width;
      v = clamp({ x: drag.vx - dx * k, y: drag.vy - dy * k, w: v.w, h: 0 }); apply();
    });
    var end = function () { drag = null; setTimeout(function () { moved = false; }, 0); };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    window.addEventListener("resize", apply); apply();
  }

  /* ------------------------------------------------------------
     4. SCÈNE DU HERO (silhouettes DJ + public, SVG léger)
     ------------------------------------------------------------ */
  function renderStage() {
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var f = "#040404", g = "";
    for (var x = -10; x < 1460; x += 34 + rnd() * 16) {
      var cx = x + rnd() * 14, cy = 372 + rnd() * 34, r = 14 + rnd() * 6;
      if (Math.abs(cx - 720) < 200) continue;
      if (rnd() > 0.45) {                         // bras levés
        var dx = (rnd() - 0.5) * 34, top = cy - 46 - rnd() * 40;
        g += '<path d="M' + (cx - 8) + ' ' + (cy + 20) + ' L' + (cx - 14 + dx) + ' ' + top + '" stroke="' + f + '" stroke-width="8" stroke-linecap="round" fill="none"/>';
        if (rnd() > 0.5) g += '<path d="M' + (cx + 8) + ' ' + (cy + 20) + ' L' + (cx + 16 + dx) + ' ' + (top + 8) + '" stroke="' + f + '" stroke-width="8" stroke-linecap="round" fill="none"/>';
      }
      g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"/><rect x="' + (cx - r - 6) + '" y="' + (cy + r - 4) + '" width="' + (2 * r + 12) + '" height="120" rx="18" fill="' + f + '"/>';
    }
    var rim = 'stroke="rgba(255,255,255,.4)" stroke-width="1.5"';
    var dj =
      '<ellipse cx="720" cy="250" rx="240" ry="150" fill="url(#glow)"/>' +
      '<path d="M655 338 C655 292 682 268 720 262 C758 268 785 292 785 338 Z" fill="' + f + '" ' + rim + '/>' +
      '<circle cx="720" cy="232" r="25" fill="' + f + '" ' + rim + '/>' +
      '<path d="M692 232 C692 198 748 198 748 232" fill="none" stroke="' + f + '" stroke-width="7" ' + '/>' +
      '<rect x="686" y="224" width="12" height="26" rx="6" fill="' + f + '"/><rect x="742" y="224" width="12" height="26" rx="6" fill="' + f + '"/>' +
      '<path d="M660 320 L610 336 M780 320 L830 336" stroke="' + f + '" stroke-width="16" stroke-linecap="round"/>' +
      '<rect x="560" y="332" width="320" height="16" rx="5" fill="#0d0d0d" ' + rim + '/>' +
      '<ellipse cx="628" cy="330" rx="34" ry="7" fill="none" stroke="hsl(0 0% 80%)" stroke-width="2.5" class="dot"/>' +
      '<ellipse cx="812" cy="330" rx="34" ry="7" fill="none" stroke="hsl(0 0% 95%)" stroke-width="2.5" class="dot" style="animation-delay:-1.2s"/>' +
      '<rect x="580" y="348" width="280" height="80" fill="#060606"/>' +
      '<rect x="592" y="362" width="256" height="4" rx="2" fill="url(#strip)"/>';
    var leds = "";
    for (var i = 0; i < 9; i++) leds += '<circle cx="' + (610 + i * 27) + '" cy="380" r="3" fill="hsl(0 0% ' + (55 + i * 5) + '%)" class="dot" style="animation-delay:-' + (i * 0.27) + 's"/>';
    var spk = '<g fill="#060606" ' + rim + '><rect x="440" y="300" width="80" height="130" rx="8"/><rect x="920" y="300" width="80" height="130" rx="8"/></g>' +
      '<g fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.5"><circle cx="480" cy="340" r="24"/><circle cx="480" cy="340" r="9"/><circle cx="960" cy="340" r="24"/><circle cx="960" cy="340" r="9"/></g>';
    $("#heroStage").innerHTML =
      '<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="strip"><stop offset="0" stop-color="#777777"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#777777"/></linearGradient></defs>' +
      spk + dj + leds + g;
  }

  /* ------------------------------------------------------------
     5. GALERIE + LIGHTBOX
     ------------------------------------------------------------ */
  var visible = [], cur = 0, lastFocus = null;
  function renderGallery() {
    var cats = ["Tout"].concat(CFG.galleryCategories);
    $("#filters").innerHTML = cats.map(function (c, i) { return '<button type="button" class="chip-f" aria-pressed="' + (i === 0) + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
    $("#gallery").innerHTML = CFG.gallery.map(function (g, i) {
      return '<button type="button" class="g-item' + (g.big ? " big" : "") + '" data-cat="' + esc(g.cat) + '" data-i="' + i + '" aria-label="Agrandir : ' + esc(g.alt) + '">' +
        media("", g.hue, g.src, g.alt, false) + "</button>";
    }).join("");
    $("#filters").addEventListener("click", function (e) {
      var b = e.target.closest(".chip-f"); if (!b) return;
      $$(".chip-f").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      $$(".g-item").forEach(function (it) {
        var show = b.dataset.cat === "Tout" || it.dataset.cat === b.dataset.cat;
        it.classList.toggle("is-hidden", !show);
        if (show) { it.classList.remove("pop"); void it.offsetWidth; it.classList.add("pop"); }
      });
    });
    $("#gallery").addEventListener("click", function (e) {
      var b = e.target.closest(".g-item"); if (!b) return;
      visible = $$(".g-item").filter(function (x) { return !x.classList.contains("is-hidden"); }).map(function (x) { return +x.dataset.i; });
      lastFocus = b; openLb(visible.indexOf(+b.dataset.i));
    });
  }
  var lb = $("#lightbox");
  function showLb(dir) {
    var g = CFG.gallery[visible[cur]], fig = $("#lbFig");
    fig.className = "lb__fig" + (dir ? (dir > 0 ? " slide-l" : " slide-r") : "");
    fig.innerHTML = media("", g.hue, g.src, g.alt, "Photo à ajouter") + "<figcaption>" + esc(g.alt) + "</figcaption>";
    var m = $(".media", fig); m.dataset.src = g.src; hydrateMedia(fig);
    $("#lbCount").textContent = (cur + 1) + " / " + visible.length;
    var multi = visible.length > 1; $("#lbPrev").hidden = $("#lbNext").hidden = !multi;
  }
  function openLb(i) { cur = Math.max(0, i); lb.hidden = false; document.body.style.overflow = "hidden"; showLb(0); $("#lbClose").focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  function stepLb(d) { cur = (cur + d + visible.length) % visible.length; showLb(d); }
  $("#lbClose").onclick = closeLb; $("#lbPrev").onclick = function () { stepLb(-1); }; $("#lbNext").onclick = function () { stepLb(1); };
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowLeft") stepLb(-1);
    else if (e.key === "ArrowRight") stepLb(1);
    else if (e.key === "Tab") {
      var f = [$("#lbClose"), $("#lbPrev"), $("#lbNext")].filter(function (b) { return !b.hidden; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (tx == null) return; var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ------------------------------------------------------------
     6. FORMULAIRE → WHATSAPP
     ------------------------------------------------------------ */
  var form = $("#quoteForm");
  var FIELDS = { name: "f-name", phone: "f-phone", email: "f-email", type: "f-type", date: "f-date", place: "f-place", guests: "f-guests" };
  function initForm() {
    $("#f-type").innerHTML = '<option value="">Choisir…</option>' + CFG.eventTypes.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("");
    $("#f-budget").innerHTML = '<option value="">Non précisé</option>' + CFG.budgets.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("");
    $("#f-date").min = todayISO();
    $("#chips").innerHTML = CFG.prestations.map(function (p, i) {
      return '<label class="chip"><input type="checkbox" name="prest" value="' + esc(p.label) + '"><span>' + esc(p.label) + "</span></label>";
    }).join("");
    $("#chips").addEventListener("change", function () { $("#e-prest").textContent = ""; });

    /* boutons « Demander un devis » des cartes événement : présélectionnent le type */
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-type]"); if (!a) return;
      var sel = $("#f-type"), t = a.dataset.type;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].text === t) sel.selectedIndex = i;
      updatePreview();
    });
    form.addEventListener("input", updatePreview); form.addEventListener("change", updatePreview);
    form.addEventListener("submit", onSubmit);
    updatePreview();
  }
  function collect() {
    return {
      name: $("#f-name").value, phone: $("#f-phone").value, email: $("#f-email").value, type: $("#f-type").value,
      date: $("#f-date").value, start: $("#f-start").value, end: $("#f-end").value, place: $("#f-place").value,
      guests: $("#f-guests").value, budget: $("#f-budget").value, msg: $("#f-msg").value,
      prestations: $$('input[name="prest"]:checked').map(function (c) { return c.value; })
    };
  }
  function updatePreview() { $("#preview").textContent = buildMessage(collect(), CFG.name); }
  function onSubmit(ev) {
    ev.preventDefault();
    var d = collect(), errs = validate(d), sum = $("#errSummary");
    $$(".err", form).forEach(function (x) { x.textContent = ""; });
    $$("[aria-invalid]", form).forEach(function (x) { x.removeAttribute("aria-invalid"); x.removeAttribute("aria-describedby"); });
    var keys = Object.keys(errs);
    if (keys.length) {
      keys.forEach(function (k) {
        $("#e-" + k).textContent = errs[k];
        var inp = FIELDS[k] && $("#" + FIELDS[k]);
        if (inp) { inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", "e-" + k); }
      });
      var order = ["name", "phone", "email", "type", "date", "place", "guests", "prest"];
      sum.hidden = false;
      sum.innerHTML = "<strong>Quelques informations sont à corriger :</strong><ul>" + order.filter(function (k) { return errs[k]; }).map(function (k) {
        return '<li><a href="#' + (FIELDS[k] || "chips") + '">' + esc(errs[k]) + "</a></li>"; }).join("") + "</ul>";
      var first = order.filter(function (k) { return errs[k]; })[0];
      sum.focus({ preventScroll: true }); sum.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      return;
    }
    sum.hidden = true; sum.innerHTML = "";
    var url = whatsappUrl(buildMessage(d, CFG.name));
    var w = window.open(url, "_blank", "noopener");
    if (!w) window.location.href = url;           // pop-up bloquée : on ouvre dans l'onglet courant
    $(".form__note").innerHTML = 'WhatsApp s\'ouvre avec votre demande. Si rien ne se passe, <a href="' + esc(url) + '" target="_blank" rel="noopener">appuyez ici</a>.';
  }

  /* ------------------------------------------------------------
     7. NAVIGATION, PARALLAXE, TIMELINE, DIALOGUES
     ------------------------------------------------------------ */
  function initNav() {
    var nav = $("#nav"), burger = $("#burger");
    var setOpen = function (o) { nav.classList.toggle("is-open", o); burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Fermer le menu" : "Ouvrir le menu"); document.body.style.overflow = o ? "hidden" : ""; };
    burger.onclick = function () { setOpen(!nav.classList.contains("is-open")); };
    $$("#navLinks a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); burger.focus(); } });
    window.matchMedia("(min-width:1080px)").addEventListener("change", function (m) { if (m.matches) setOpen(false); });

    var links = {}; $$("#navLinks a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting) return;
          var id = en.target.id === "etapes" || en.target.id === "demande" ? null : en.target.id === "zone" ? "contact" : en.target.id;
          $$("#navLinks a").forEach(function (a) { a.classList.remove("is-active"); });
          if (id && links[id]) links[id].classList.add("is-active");
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $$("main section[id]").forEach(function (s) { io.observe(s); });
    }
  }

  function initScroll() {
    var nav = $("#nav"), layers = $$("[data-speed]"), hero = $("#accueil"), content = $(".hero__content"), ticking = false;
    function frame() {
      ticking = false;
      var y = window.scrollY;
      nav.classList.toggle("is-scrolled", y > 20);
      if (reduce || y > window.innerHeight * 1.2) return;
      layers.forEach(function (l) { l.style.transform = "translate3d(0," + (y * parseFloat(l.dataset.speed)).toFixed(1) + "px,0)"; });
      content.style.opacity = Math.max(0, 1 - y / (window.innerHeight * 0.75));
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
  }

  function initTimeline() {
    var tl = $("#timeline"), steps = $$(".step", tl), done = false;
    function run() {
      if (done) return; done = true;
      if (reduce) { tl.style.setProperty("--p", 1); steps.forEach(function (s) { s.classList.add("is-on"); }); return; }
      var t0 = null, dur = 1800;
      (function tick(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / dur);
        tl.style.setProperty("--p", p);
        steps.forEach(function (s, i) { if (p >= i / steps.length + 0.02) s.classList.add("is-on"); });
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.35 });
      io.observe(tl);
    } else run();
  }

  function initPrep() {
    var s = $("#prep");
    if (!s || reduce || !("IntersectionObserver" in window)) return;   // sans animation : scène finale affichée
    s.classList.add("is-armed");
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { s.classList.add("is-play"); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(s);
  }

  function initDialogs() {
    var L = CFG.legal, mail = esc(CFG.email);
    $("#legalBody").innerHTML =
      '<h2 id="legalT">Mentions légales</h2><p class="todo">[À COMPLÉTER] Renseignez ces informations dans assets/config.js (section legal).</p>' +
      "<h3>Éditeur du site</h3><p>" + esc(CFG.name) + "<br>" + esc(L.owner) + "<br>" + esc(L.status) + "<br>SIRET : " + esc(L.siret) + "<br>Adresse : " + esc(L.address) + "</p>" +
      "<h3>Contact</h3><p>Téléphone : " + esc(CFG.phoneDisplay) + "<br>Email : " + mail + "</p>" +
      "<h3>Hébergement</h3><p>" + esc(L.host) + "</p>" +
      "<h3>Propriété intellectuelle</h3><p>Les textes, visuels et logos de ce site sont la propriété de leur auteur. Toute reproduction sans autorisation est interdite.</p>";
    $("#privBody").innerHTML =
      '<h2 id="privT">Politique de confidentialité</h2><p class="todo">Texte de base à faire valider avant publication.</p>' +
      "<h3>Données saisies dans le formulaire</h3><p>Les informations que vous saisissez (nom, téléphone, email, détails de l'événement) servent uniquement à rédiger votre message. Elles ne sont ni enregistrées ni envoyées à un serveur de ce site : le message s'ouvre dans WhatsApp sur votre appareil, et c'est vous qui décidez de l'envoyer.</p>" +
      "<h3>WhatsApp</h3><p>Une fois le message envoyé via WhatsApp, son traitement dépend de la politique de confidentialité de WhatsApp.</p>" +
      "<h3>Cookies et polices</h3><p>Ce site ne dépose pas de cookies de suivi ni d'outil de mesure d'audience. Les polices de caractères sont chargées depuis Google Fonts, ce qui transmet votre adresse IP à Google.</p>" +
      "<h3>Vos droits</h3><p>Pour toute demande relative à vos données (accès, rectification, suppression), écrivez à " + mail + ".</p>";
    $$("[data-dialog]").forEach(function (b) { b.onclick = function () { var d = $("#" + b.dataset.dialog); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }; });
    $$(".dlg").forEach(function (d) { d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); });
  }

  /* ------------------------------------------------------------
     8. DÉMARRAGE
     ------------------------------------------------------------ */
  renderStatic(); renderStage();
  if (CFG.showServices === false) {                    // prestations masquées : section, liens et bouton du hero
    $("#prestations").remove();
    $$('a[href="#prestations"]').forEach(function (a) { (a.closest("li") || a).remove(); });
  }
  if (CFG.showEquipment === false) {                    // matériel masqué : on retire la section et ses liens
    $("#materiel").remove();
    $$('a[href="#materiel"]').forEach(function (a) { (a.closest("li") || a).remove(); });
  }
  if (CFG.showGallery === false) {                      // galerie masquée : on retire la section et ses liens
    $("#galerie").remove();
    $$('a[href="#galerie"]').forEach(function (a) { (a.closest("li") || a).remove(); });
  } else renderGallery();
  hydrateMedia(document);
  initForm(); initNav(); initScroll(); initTimeline(); initPrep(); initDialogs();
})(typeof window !== "undefined" ? window : globalThis);
