// Holiday looks for the Wisemonie mark: a 3D Santa cap 15-31 Dec and confetti
// 1-4 Jan (Lagos time), back to normal from 5 Jan. Same art as the app.
  var LOGO = [
    ['#016078', 'M317.328 235.899C318.431 235.302 319.674 235.013 320.927 235.061L619.181 246.554C624.499 246.759 627.652 252.588 624.914 257.151L465.562 522.664C464.314 524.743 462.079 526.028 459.654 526.061L225.105 529.231L164.02 529.272L131.335 529.236C128.432 529.233 125.832 527.439 124.8 524.726L68.6887 377.271C67.4405 373.991 68.8142 370.294 71.9012 368.624L317.328 235.899Z'],
    ['#02A399', 'M272.01 142.125C273.258 141.258 274.754 140.82 276.273 140.879L574.002 152.352C579.342 152.558 582.491 158.431 579.707 162.993L420.68 423.61C419.425 425.666 417.201 426.933 414.792 426.963L192.183 429.773C184.817 429.866 178.099 434 174.697 440.534L133.909 518.859C131.261 523.944 123.959 523.864 121.423 518.723L49.6762 373.302C48.5653 371.051 48.7454 368.377 50.1481 366.294L138.093 235.737C138.578 235.017 139.192 234.394 139.905 233.899L272.01 142.125Z'],
    ['#68E570', 'M225.112 76.9125C226.427 75.0839 228.542 74 230.794 74H527.498C532.842 74 536.215 79.7474 533.609 84.4134L384.735 350.961C383.56 353.064 381.387 354.415 378.981 354.538L156.645 365.918C149.288 366.294 142.734 370.684 139.586 377.344L102.261 456.302C99.7361 461.642 92.1398 461.647 89.6078 456.311L36.7713 344.948C35.6785 342.644 35.9243 339.929 37.413 337.86L225.112 76.9125Z'],
    ['#D9FC62', 'M190.112 2.91248C191.427 1.08391 193.542 0 195.794 0H492.498C497.842 0 501.215 5.74741 498.609 10.4134L349.735 276.961C348.56 279.064 346.387 280.415 343.981 280.538L121.645 291.918C114.288 292.294 107.734 296.684 104.586 303.344L67.2606 382.302C64.7361 387.642 57.1398 387.647 54.6078 382.311L1.77133 270.948C0.678542 268.644 0.924349 265.929 2.41299 263.86L190.112 2.91248Z']
  ];
  var COLOURS = [['#D9FC62', '#9DBB2E'], ['#02A399', '#016B64'], ['#E8B730', '#A67C12'], ['#D4537E', '#8E2A4E'], ['#68E570', '#2F9E39'], ['#378ADD', '#1A5A9E']];
  var PIECES = [[120, -70, -0.5, 0.9, 0, 0], [290, -150, 0.3, 0.3, 2, 1], [470, -110, 0.9, 1.1, 3, 2], [620, -20, -0.3, 0.5, 1, 0], [-20, 120, 0.6, 0.7, 5, 1], [660, 170, 0.2, 1.2, 4, 2], [400, -210, -0.8, 0.4, 0, 0], [30, -10, 1.2, 1.0, 2, 2]];

  // Same dates as the app, in Lagos time: cap 15-31 Dec, confetti 1-4 Jan.
  function look(now) {
    var d = new Date((now === undefined ? Date.now() : now) + 3600000);
    var m = d.getUTCMonth() + 1, day = d.getUTCDate();
    if (m === 12 && day >= 15) return 'cap';
    if (m === 1 && day <= 4) return 'confetti';
    return 'none';
  }

  function cap() {
    return '<defs>' +
      '<radialGradient id="wmh-red" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#FF6B5E"/><stop offset=".45" stop-color="#D62828"/><stop offset="1" stop-color="#7A0E10"/></radialGradient>' +
      '<linearGradient id="wmh-fold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B01E1E"/><stop offset="1" stop-color="#5E0A0C"/></linearGradient>' +
      '<linearGradient id="wmh-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F1F1EE"/><stop offset="1" stop-color="#C9C9C4"/></linearGradient>' +
      '<radialGradient id="wmh-ball" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#EEEEEA"/><stop offset="1" stop-color="#B8B8B2"/></radialGradient>' +
      '<filter id="wmh-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>' +
      '</defs>' +
      '<g transform="translate(330 -14) rotate(12) scale(.86) translate(-330 20)">' +
      '<ellipse cx="330" cy="32" rx="190" ry="30" fill="#000" opacity=".22" filter="url(#wmh-blur)"/>' +
      '<path d="M185 -12C205 -170 360 -270 500 -250C560 -240 600 -200 615 -140C585 -175 545 -185 515 -170C470 -130 460 -70 478 -12Z" fill="url(#wmh-red)"/>' +
      '<path d="M515 -170C545 -185 585 -175 615 -140C590 -150 560 -148 540 -130Z" fill="url(#wmh-fold)"/>' +
      '<path d="M250 -60C290 -170 380 -225 450 -228" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="14" fill="none" stroke-linecap="round"/>' +
      '<rect x="160" y="-48" width="340" height="76" rx="38" fill="url(#wmh-fur)"/>' +
      '<g fill="#FFFFFF" fill-opacity=".9"><circle cx="200" cy="-40" r="17"/><circle cx="250" cy="-46" r="17"/><circle cx="305" cy="-44" r="17"/><circle cx="360" cy="-46" r="17"/><circle cx="415" cy="-43" r="17"/><circle cx="462" cy="-40" r="17"/></g>' +
      '<circle cx="622" cy="-128" r="46" fill="url(#wmh-ball)"/>' +
      '</g>';
  }

  function confetti() {
    var defs = '', body = '';
    PIECES.forEach(function (p, i) {
      var c = COLOURS[p[4] % COLOURS.length];
      var squash = Math.max(0.18, Math.abs(Math.cos(p[3])));
      defs += '<linearGradient id="wmh-c' + i + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".5" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient>';
      var shape = p[5] % 3 === 1
        ? '<ellipse cx="0" cy="0" rx="15" ry="15"'
        : p[5] % 3 === 0 ? '<rect x="-26" y="-14" width="52" height="28" rx="5"' : '<rect x="-8" y="-34" width="16" height="68" rx="5"';
      body += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + (p[2] * 180 / Math.PI).toFixed(1) + ') scale(1 ' + squash.toFixed(3) + ')">' + shape + ' fill="url(#wmh-c' + i + ')"/></g>';
    });
    return '<defs>' + defs + '</defs>' + body;
  }

  function logo() {
    return LOGO.map(function (l) { return '<path d="' + l[1] + '" fill="' + l[0] + '"/>'; }).join('');
  }

  // A square icon: the logo with today's cap or confetti, or null on a normal day.
  function iconSvg(which) {
    if (which === 'none') return null;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="-85 -250 800 800">' +
      logo() + (which === 'cap' ? cap() : confetti()) + '</svg>';
  }

  // Draws the icon as a 64 px PNG (every browser shows PNG tab icons) and
  // puts it on every icon link in the page.
  function setTabIcon(which) {
    var svg = iconSvg(which);
    if (!svg) return;
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = c.height = 64;
      c.getContext('2d').drawImage(img, 0, 0, 64, 64);
      var url = c.toDataURL('image/png');
      var apply = function () {
        var links = document.querySelectorAll('link[rel~="icon"]');
        for (var i = 0; i < links.length; i++) {
          if (links[i].href !== url) { links[i].type = 'image/png'; links[i].href = url; }
        }
      };
      apply();
      // Pages that add their icon links late (Next.js) get theirs swapped too.
      if (window.MutationObserver) {
        var watch = new MutationObserver(apply);
        watch.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
        setTimeout(function () { watch.disconnect(); }, 10000);
      }
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

export { look, cap, confetti, iconSvg, setTabIcon };
