(() => {
  "use strict";
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");

  /* Cabeçalho, barra de progresso e leve paralaxe da foto da loja */
  const photo = document.querySelector(".about-photo");
  const pimg = photo && photo.querySelector("img");
  const lake = document.querySelector(".lake");
  const lakeImg = lake && lake.querySelector(".lake-photo img");
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    root.style.setProperty("--prog", max > 0 ? (y / max).toFixed(4) : 0);
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (!reduce) {
      [[pimg, photo, 14], [lakeImg, lake, 40]].forEach(([img, box, amp]) => {
        if (!img || !box) return;
        const r = box.getBoundingClientRect();
        const c = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; // -1..1
        img.style.setProperty("--py", Math.max(-1, Math.min(1, c)) * -amp + "px");
      });
    }
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  update();

  /* Carrossel do topo: troca a cada 6 s, com pausa (WCAG 2.2.2) */
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const slides = [...hero.querySelectorAll(".slide")];
  const dots = [...hero.querySelectorAll(".dots button")];
  const pauseBtn = hero.querySelector(".pause");
  let cur = 0, timer = null, userPaused = reduce, visible = true;

  const show = (n) => {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => {
      s.classList.remove("is-on");
      if (i === cur) { void s.offsetWidth; s.classList.add("is-on"); s.loading = "eager"; }
    });
    dots.forEach((d, i) => { d.classList.toggle("is-on", i === cur); d.setAttribute("aria-current", i === cur ? "true" : "false"); });
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const play = () => { stop(); if (!userPaused && visible && !document.hidden && !reduce) timer = setInterval(() => show(cur + 1), 6000); };
  const syncBtn = () => {
    if (!pauseBtn) return;
    pauseBtn.setAttribute("aria-label", userPaused ? "Retomar fotos do topo" : "Pausar fotos do topo");
    pauseBtn.querySelector("use").setAttribute("href", userPaused ? "#i-play" : "#i-pause");
  };

  dots.forEach((d) => d.addEventListener("click", () => { show(+d.dataset.go); play(); }));
  if (pauseBtn) pauseBtn.addEventListener("click", () => { userPaused = !userPaused; syncBtn(); play(); });
  document.addEventListener("visibilitychange", play);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; play(); }, { threshold: 0.2 }).observe(hero);
  }
  syncBtn();
  play();

  /* Atalho: tocar num card de foto já marca o item na lista de orçamento */
  document.querySelectorAll(".tile[data-item]").forEach((t) => {
    t.addEventListener("click", () => {
      const area = document.getElementById("lista");
      if (!area) return;
      const item = t.dataset.item;
      if (!area.value.split("\n").map((s) => s.trim()).includes(item)) area.value += (area.value && !area.value.endsWith("\n") ? "\n" : "") + item + "\n";
    });
  });
})();
