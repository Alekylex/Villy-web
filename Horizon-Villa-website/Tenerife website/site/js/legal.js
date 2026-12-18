/* =========================================================================
   LEGAL PAGE — legal notice, privacy and cookies
   in English · Čeština · Español · Deutsch. Rendered into legal.html.

   The texts are the same for both villas; everything that differs (the
   villa's address, times, deposit, cancellation…) comes from
   VILLA_CONFIG.legal in js/config.js. Anything still empty there shows up
   on the page highlighted as "to be completed".

   Have these texts checked by your gestor / a Spanish lawyer before launch.
   ========================================================================= */
(function () {
  "use strict";

  const CFG = window.VILLA_CONFIG || {};
  const L = CFG.legal || {};
  const I18N = window.I18N;

  const TODO = { en: "to be completed", cs: "doplnit", es: "pendiente", de: "noch zu ergänzen" };

  const TEXT = {
    /* ================================================================ EN */
    en: {
      title: "Legal information",
      updated: "Last updated",
      back: "Back to the website",
      toc: "On this page",
      sections: [
        { id: "legal", h: "Legal notice", html: `
<dl class="facts">
  <dt>Address of the villa</dt><dd>{address}</dd>
  <dt>Email</dt><dd>{email}</dd>
</dl>
<h3>Content and photos</h3>
<p>The texts, design and photos of the property on this website belong to the owner and may not be copied without permission. Some landscape photos come from Pexels and Unsplash and are used under their free licences.</p>
<h3>Liability</h3>
<p>We keep the information on this website as accurate and up to date as we can.</p>` },

        { id: "privacy", h: "Privacy policy", html: `
<p>We take the protection of your personal data seriously and handle it in line with the EU General Data Protection Regulation (GDPR).</p>` },

        { id: "cookies", h: "Cookies", html: `
<p>This website does not use cookies for statistics, advertising or tracking, and loads no third-party trackers. That is why there is no cookie banner.</p>
<p>Your browser only stores two small preferences in its local storage: the language you chose and whether you hid the photo thumbnails. They never leave your device and you can delete them at any time in your browser settings.</p>
<p>The map is not loaded until you click "Show map". From that moment Google may set its own cookies; see <a href="https://policies.google.com/privacy" rel="noopener">Google's privacy policy</a>.</p>` }
      ]
    },

    /* ================================================================ CS */
    cs: {
      title: "Právní informace",
      updated: "Poslední aktualizace",
      back: "Zpět na web",
      toc: "Na této stránce",
      sections: [
        { id: "legal", h: "Právní upozornění", html: `
<dl class="facts">
  <dt>Adresa vily</dt><dd>{address}</dd>
  <dt>E-mail</dt><dd>{email}</dd>
</dl>
<h3>Obsah a fotografie</h3>
<p>Texty, design a fotografie nemovitosti na tomto webu patří vlastníkovi a bez svolení se nesmí kopírovat. Některé fotografie krajiny pochází z Pexels a Unsplash a jsou použity podle jejich bezplatných licencí.</p>
<h3>Odpovědnost</h3>
<p>Informace na webu udržujeme co nejpřesnější a aktuální.</p>` },

        { id: "privacy", h: "Ochrana osobních údajů", html: `
<p>Ochranu vašich osobních údajů bereme vážně a zpracováváme je v souladu s obecným nařízením EU o ochraně osobních údajů (GDPR).</p>` },

        { id: "cookies", h: "Cookies", html: `
<p>Tento web nepoužívá cookies pro statistiky, reklamu ani sledování a nenačítá žádné sledovací nástroje třetích stran. Proto nemá cookie lištu.</p>
<p>Váš prohlížeč si do svého místního úložiště ukládá jen dvě drobná nastavení: zvolený jazyk a zda jste skryli náhledy fotek. Nikdy neopustí vaše zařízení a v nastavení prohlížeče je můžete kdykoli smazat.</p>
<p>Mapa se načte až po kliknutí na „Zobrazit mapu“. Od té chvíle může Google ukládat vlastní cookies; viz <a href="https://policies.google.com/privacy" rel="noopener">zásady ochrany soukromí Google</a>.</p>` }
      ]
    },

    /* ================================================================ ES */
    es: {
      title: "Información legal",
      updated: "Última actualización",
      back: "Volver a la web",
      toc: "En esta página",
      sections: [
        { id: "legal", h: "Aviso legal", html: `
<dl class="facts">
  <dt>Dirección de la vivienda</dt><dd>{address}</dd>
  <dt>Correo electrónico</dt><dd>{email}</dd>
</dl>
<h3>Contenidos y fotografías</h3>
<p>Los textos, el diseño y las fotografías de la vivienda pertenecen al titular y no pueden copiarse sin autorización. Algunas fotografías de paisajes proceden de Pexels y Unsplash y se utilizan conforme a sus licencias gratuitas.</p>
<h3>Responsabilidad</h3>
<p>Mantenemos la información de esta web tan exacta y actualizada como podemos.</p>` },

        { id: "privacy", h: "Política de privacidad", html: `
<p>Nos tomamos en serio la protección de sus datos personales y los tratamos conforme al Reglamento General de Protección de Datos de la UE (RGPD).</p>` },

        { id: "cookies", h: "Cookies", html: `
<p>Esta web no utiliza cookies de análisis, publicidad ni seguimiento, y no carga rastreadores de terceros. Por eso no muestra un aviso de cookies.</p>
<p>Su navegador solo guarda en su almacenamiento local dos pequeñas preferencias: el idioma elegido y si ha ocultado las miniaturas de las fotos. No salen de su dispositivo y puede borrarlas en cualquier momento desde la configuración del navegador.</p>
<p>El mapa no se carga hasta que pulsa «Ver mapa». A partir de ese momento Google puede instalar sus propias cookies; consulte la <a href="https://policies.google.com/privacy" rel="noopener">política de privacidad de Google</a>.</p>` }
      ]
    },

    /* ================================================================ DE */
    de: {
      title: "Rechtliche Informationen",
      updated: "Zuletzt aktualisiert",
      back: "Zurück zur Website",
      toc: "Auf dieser Seite",
      sections: [
        { id: "legal", h: "Impressum", html: `
<dl class="facts">
  <dt>Anschrift der Unterkunft</dt><dd>{address}</dd>
  <dt>E-Mail</dt><dd>{email}</dd>
</dl>
<h3>Inhalte und Fotos</h3>
<p>Texte, Gestaltung und Fotos der Unterkunft gehören dem Eigentümer und dürfen nicht ohne Erlaubnis kopiert werden. Einige Landschaftsfotos stammen von Pexels und Unsplash und werden gemäß deren kostenlosen Lizenzen verwendet.</p>
<h3>Haftung</h3>
<p>Wir halten die Angaben auf dieser Website so genau und aktuell wie möglich.</p>` },

        { id: "privacy", h: "Datenschutzerklärung", html: `
<p>Wir nehmen den Schutz Ihrer personenbezogenen Daten ernst und verarbeiten sie gemäß der Datenschutz-Grundverordnung der EU (DSGVO).</p>` },

        { id: "cookies", h: "Cookies", html: `
<p>Diese Website verwendet keine Cookies für Statistik, Werbung oder Tracking und lädt keine Tracker von Drittanbietern. Deshalb gibt es kein Cookie-Banner.</p>
<p>Ihr Browser speichert in seinem lokalen Speicher nur zwei kleine Einstellungen: die gewählte Sprache und ob Sie die Vorschaubilder der Fotos ausgeblendet haben. Sie verlassen Ihr Gerät nie und lassen sich jederzeit in den Browsereinstellungen löschen.</p>
<p>Die Karte wird erst geladen, wenn Sie auf „Karte anzeigen“ klicken. Ab diesem Moment kann Google eigene Cookies setzen; siehe die <a href="https://policies.google.com/privacy" rel="noopener">Datenschutzerklärung von Google</a>.</p>` }
      ]
    }
  };

  /* ---------------------------------------------------------------- render */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function values(lang) {
    const todo = `<mark class="todo">${TODO[lang] || TODO.en}</mark>`;
    const v = (x) => (x === undefined || x === null || String(x).trim() === "" ? todo : esc(x));
    const formNote = {
      en: " (only if the form is connected to such a service)",
      cs: " (jen pokud je formulář na takovou službu napojen)",
      es: " (solo si el formulario está conectado a dicho servicio)",
      de: " (nur wenn das Formular an einen solchen Dienst angebunden ist)"
    };
    return {
      address: v(L.address),
      email: L.email || CFG.email ? `<a href="mailto:${esc(L.email || CFG.email)}">${esc(L.email || CFG.email)}</a>` : todo,
      phone: (L.phone || CFG.phone) ? esc(L.phone || CFG.phone) : "", villa: v(L.villaName),
      checkin: v(L.checkin), checkout: v(L.checkout),
      maxGuests: v(CFG.maxGuests), minNights: v(CFG.minNights),
      depositPercent: v(L.depositPercent), balanceDays: v(L.balanceDays),
      freeCancelDays: v(L.freeCancelDays), securityDeposit: v(L.securityDeposit),
      paymentMethods: v(L.paymentMethods && (L.paymentMethods[lang] || L.paymentMethods.en || L.paymentMethods)),
      formNote: CFG.formEndpoint ? "" : formNote[lang] || formNote.en
    };
  }

  function render() {
    const lang = TEXT[I18N.lang] ? I18N.lang : "en";
    const T = TEXT[lang], vals = values(lang);
    // the phone is optional: while it is not set, its row is left out instead of showing "to be completed"
    const fill = (html) => html.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m)).replace(/\s*<dt>[^<]*<\/dt><dd><\/dd>/g, "");
    document.title = `${T.title} · ${L.villaName || ""}`.replace(/ · $/, "");
    document.querySelector("[data-legal-title]").textContent = T.title;
    document.querySelector("[data-legal-back]").textContent = T.back;
    const upd = L.updated ? new Intl.DateTimeFormat(I18N.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(L.updated + "T12:00:00")) : "";
    document.querySelector("[data-legal-updated]").textContent = upd ? `${T.updated}: ${upd}` : "";
    document.querySelector("[data-legal-toc-label]").textContent = T.toc;
    document.querySelector("[data-legal-toc]").innerHTML = T.sections.map((s) => `<li><a href="#${s.id}">${s.h}</a></li>`).join("");
    document.querySelector("[data-legal-body]").innerHTML = T.sections
      .map((s) => `<section class="legal-section" id="${s.id}"><h2>${s.h}</h2>${fill(s.html)}</section>`).join("");
    // keep the language when going back to the main page
    document.querySelector("[data-legal-back]").href = `index.html?lang=${lang}`;
    // jump to the requested section after (re)rendering
    if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  }

  render();
  I18N.onChange(render);
})();
