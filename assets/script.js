(function () {
  // Anti-scraper email: the real address is never in the page source, and is
  // not assembled on load either. It's stored ROT13'd + reversed in data-e and
  // only decoded on a genuine human action (a click, or printing the page).
  function reveal(enc) {
    return enc.split("").reverse().join("").replace(/[a-z]/gi, function (c) {
      var base = c <= "Z" ? 65 : 97;
      return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
    });
  }

  // CTA links: address is assembled at click time, then the mail client opens.
  document.querySelectorAll(".js-email-open").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      window.location.href = "mailto:" + reveal(el.getAttribute("data-e"));
    });
  });

  // Footer / contact: first click swaps the placeholder for the real link.
  document.querySelectorAll(".js-email-reveal").forEach(function (el) {
    el.addEventListener("click", function revealOnce(e) {
      e.preventDefault();
      var addr = reveal(el.getAttribute("data-e"));
      el.textContent = addr;
      el.setAttribute("href", "mailto:" + addr);
      el.dataset.revealed = "1"; // sticky: don't re-hide after printing
      el.removeEventListener("click", revealOnce);
    });
  });

  // Printing is a human action, so the address goes on the printed page.
  // Reveal on beforeprint (covers Cmd+P and the resumé's print button), then
  // restore the on-screen placeholder afterward so screens stay clean.
  function revealForPrint() {
    document.querySelectorAll(".js-email-reveal").forEach(function (el) {
      if (el.dataset.revealed) return; // already shown by a click
      if (el.dataset.printText === undefined) el.dataset.printText = el.textContent;
      var addr = reveal(el.getAttribute("data-e"));
      el.textContent = addr;
      el.setAttribute("href", "mailto:" + addr);
    });
    document.querySelectorAll(".js-email-open").forEach(function (el) {
      if (el.dataset.openHref === undefined) el.dataset.openHref = el.getAttribute("href");
      el.setAttribute("href", "mailto:" + reveal(el.getAttribute("data-e")));
    });
  }
  function restoreAfterPrint() {
    document.querySelectorAll(".js-email-reveal").forEach(function (el) {
      if (el.dataset.revealed || el.dataset.printText === undefined) return;
      el.textContent = el.dataset.printText;
      el.setAttribute("href", "#");
      delete el.dataset.printText;
    });
    document.querySelectorAll(".js-email-open").forEach(function (el) {
      if (el.dataset.openHref === undefined) return;
      el.setAttribute("href", el.dataset.openHref);
      delete el.dataset.openHref;
    });
  }
  window.addEventListener("beforeprint", revealForPrint);
  window.addEventListener("afterprint", restoreAfterPrint);

  // "Print / Save as PDF" button: reveal explicitly (don't rely on the browser
  // firing beforeprint), print, then restore the on-screen state.
  document.querySelectorAll(".js-print").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      revealForPrint();
      window.print();
      restoreAfterPrint();
    });
  });

  // Easter egg: click the "hello world!" wordmark to cycle it through the
  // canonical first program in a handful of languages.
  var wm = document.querySelector(".wordmark");
  if (wm) {
    var greetings = [
      "hello world!",
      'print("hello world") 💙💙💙',
      'std::cout << "hello world"; 💙💙',
      'printf("hello world\\n"); 💙',
      'console.log("hello world") 💙',
      'println!("hello world"); 🤔',
      'fmt.Println("hello world") 😒',
      'puts "hello world" 😒',
      '<?php echo "hello world"; ?> 🤮'
    ];
    var gi = 0;
    wm.addEventListener("click", function () {
      gi = (gi + 1) % greetings.length;
      wm.textContent = greetings[gi];
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      wm.classList.remove("swap");
      void wm.offsetWidth;   // reflow so the animation restarts on each click
      wm.classList.add("swap");
    });
  }
})();
