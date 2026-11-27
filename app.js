(() => {
  const C = window.EVIGIA;
  const $ = (id) => document.getElementById(id);
  const brl = (n) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const waLink = (msg) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;

  /* ---------- Contatos ---------- */
  document.querySelectorAll(".js-whats").forEach((a) => {
    a.href = waLink(a.dataset.msg || "Olá! Quero conhecer o eVigia.");
    a.target = "_blank"; a.rel = "noopener";
  });
  document.querySelectorAll(".js-mail").forEach((a) => (a.href = `mailto:${C.email}`));
  document.querySelectorAll(".js-insta").forEach((a) => {
    a.href = `https://instagram.com/${C.instagram}`; a.target = "_blank"; a.rel = "noopener";
  });
  if ($("year")) $("year").textContent = new Date().getFullYear();

  /* ---------- Menu mobile ---------- */
  const nav = document.querySelector(".nav");
  const burger = document.querySelector(".nav__burger");
  if (burger) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open);
    });
    document.querySelectorAll(".nav__links a").forEach((a) =>
      a.addEventListener("click", () => nav.classList.remove("is-open"))
    );
  }

  /* ---------- Simulação do painel (hero) ---------- */
  const feed = $("demo-feed");
  if (feed) {
    const count = $("demo-count");
    const pcs = ["PC-FINANCEIRO-02", "PC-VENDAS-05", "PC-RECEP-01", "PC-COMERCIAL-03", "PC-RH-01"];
    const usb = ["SanDisk 64GB", "Kingston 32GB", "HD externo Seagate 1TB", "Celular via cabo USB"];
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const now = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

    const push = (kind, title, sub, blocked) => {
      const el = document.createElement("div");
      el.className = `alert alert--${kind} is-new`;
      const b = document.createElement("b"); b.textContent = title;
      const s = document.createElement("span"); s.textContent = sub;
      const t = document.createElement("time"); t.textContent = now();
      el.append(b, s, t);
      feed.prepend(el);
      while (feed.children.length > 4) feed.lastElementChild.remove();
      if (blocked) {
        count.textContent = +count.textContent + 1;
        count.classList.remove("bump"); void count.offsetWidth; count.classList.add("bump");
      }
    };

    document.querySelectorAll("[data-demo]").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (btn.dataset.demo === "usb") push("red", "Pendrive bloqueado", `${pick(pcs)} · ${pick(usb)}`, true);
        else push("blue", "Site bloqueado: apostas", `Tentativa de acesso · ${pick(pcs)}`, true);
      })
    );
    $("demo-search").addEventListener("submit", (e) => {
      e.preventDefault();
      const word = $("demo-word").value.trim().slice(0, 40) || "lista de clientes";
      push("amber", `Palavra vigiada: “${word}”`, `Pesquisa na web · ${pick(pcs)}`, false);
    });
    document.querySelectorAll(".bars i").forEach((b, i) => b.style.setProperty("--i", i));
  }

  /* ---------- Planos: mensal / anual, simulador e checkout ---------- */
  const plans = document.querySelectorAll(".plan");
  if (plans.length) {
    let cycle = "mensal";
    const perMonth = (key) => (cycle === "anual" ? C.plans[key].yearly / 12 : C.plans[key].monthly);
    const simN = $("sim-n"), simOut = $("sim-out");
    const machines = () => Math.min(9999, Math.max(1, parseInt(simN?.value, 10) || 1));

    const render = () => {
      plans.forEach((card) => {
        const key = card.dataset.plan, p = C.plans[key];
        card.querySelector(".js-price").textContent = brl(perMonth(key));
        card.querySelector(".js-bill").textContent =
          cycle === "anual" ? `R$ ${brl(p.yearly)} por máquina, cobrado por ano` : "cobrado mensalmente";
        const buy = card.querySelector(".js-buy");
        const link = C.checkout[key]?.[cycle];
        if (link) { buy.href = link; buy.removeAttribute("target"); }
        else {
          buy.href = waLink(`Olá! Quero testar o eVigia ${p.name} (${cycle}) em ${machines()} máquina(s).`);
          buy.target = "_blank"; buy.rel = "noopener";
        }
      });
      if (simOut) {
        const n = machines();
        simOut.replaceChildren(...Object.keys(C.plans).map((key) => {
          const span = document.createElement("span");
          if (key === "profissional") span.className = "hot";
          const total = cycle === "anual" ? C.plans[key].yearly * n : C.plans[key].monthly * n;
          const b = document.createElement("b");
          b.textContent = `R$ ${brl(total)}`;
          span.append(`${C.plans[key].name}: `, b, cycle === "anual" ? "/ano" : "/mês");
          return span;
        }));
      }
    };
    document.querySelectorAll(".cycle__opt").forEach((btn) =>
      btn.addEventListener("click", () => {
        document.querySelectorAll(".cycle__opt").forEach((b) => b.classList.remove("is-on"));
        btn.classList.add("is-on");
        cycle = btn.dataset.cycle;
        render();
      })
    );
    simN?.addEventListener("input", render);
    render();
  }

  /* ---------- Calculadora ---------- */
  if ($("calc")) {
    const fmtIdle = (min) => {
      if (min < 60) return `${min} min`;
      const h = Math.floor(min / 60), m = min % 60;
      return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
    };
    const calc = () => {
      const people = +$("i-people").value, hour = +$("i-hour").value, idle = +$("i-idle").value;
      $("o-people").textContent = people;
      $("o-hour").textContent = hour;
      $("o-idle").textContent = fmtIdle(idle);
      $("calc-loss").textContent = "R$ " + Math.round(people * hour * (idle / 60) * 21).toLocaleString("pt-BR");
      $("calc-cost").textContent = `R$ ${brl(people * C.plans.profissional.monthly)}/mês`;
    };
    ["i-people", "i-hour", "i-idle"].forEach((id) => $(id).addEventListener("input", calc));
    calc();
  }

  /* ---------- Formulário → WhatsApp ---------- */
  const lead = $("lead");
  if (lead) {
    lead.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(lead);
      const nome = String(d.get("nome") || "").trim().slice(0, 60);
      const n = parseInt(d.get("maquinas"), 10) || 1;
      window.open(waLink(`Olá! Sou ${nome} e quero testar o eVigia grátis em ${n} máquina(s).`), "_blank", "noopener");
    });
  }

  /* ---------- Barra fixa no celular ---------- */
  const sticky = $("sticky-cta"), hero = document.querySelector(".hero"), fin = $("comecar");
  if (sticky && hero && "IntersectionObserver" in window) {
    const seen = new Map();
    const io2 = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target, e.isIntersecting));
      sticky.classList.toggle("is-on", !seen.get(hero) && !seen.get(fin));
    });
    io2.observe(hero); if (fin) io2.observe(fin);
  }


  /* ---------- Vitrine de recursos (abas) ---------- */
  const tabs = document.querySelectorAll(".show__tab");
  if (tabs.length) {
    const panes = document.querySelectorAll(".show__pane");
    const pick = (name) => {
      tabs.forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on); });
      panes.forEach((p) => { const on = p.dataset.pane === name; p.hidden = !on; p.classList.toggle("is-on", on); });
    };
    let auto = null, i = 0;
    const order = [...tabs].map((t) => t.dataset.tab);
    const stop = () => { clearInterval(auto); auto = null; };
    tabs.forEach((t) => t.addEventListener("click", () => { stop(); pick(t.dataset.tab); }));
    // troca sozinha enquanto a vitrine está visível e ninguém clicou
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = $("show");
    if (!reduce && "IntersectionObserver" in window) {
      let touched = false;
      show.addEventListener("pointerenter", () => { touched = true; stop(); });
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !touched && !auto) auto = setInterval(() => { i = (i + 1) % order.length; pick(order[i]); }, 4500);
        else if (!e.isIntersecting) stop();
      }, { threshold: 0.4 }).observe(show);
    }
  }

  /* ---------- Brilho que segue o mouse ---------- */
  document.querySelectorAll(".feat, .plan, .steps li, .lgpd__list li").forEach((el) =>
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    })
  );

  /* ---------- Barra de progresso da leitura ---------- */
  const bar = $("progress");
  if (bar) {
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ---------- Animação ao rolar ---------- */
  const els = document.querySelectorAll(".head, .story__row, .show, .feat, .steps li, .plan, .risk, .lgpd__list li, .calc, .table-wrap, .segs, .lead-form");
  if ("IntersectionObserver" in window) {
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
  }
})();
