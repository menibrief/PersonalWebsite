(function () {
  // "Print / Save as PDF" button.
  document.querySelectorAll(".js-print").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      window.print();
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
