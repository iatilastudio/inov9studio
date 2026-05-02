const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const currentYear = document.querySelector("#current-year");
const siteHeader = document.querySelector(".site-header");
const heroCanvas = document.querySelector("#hero-particles");
const heroSection = document.querySelector("#hero");
const heroTyping = document.querySelector("#hero-typing");
const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-form-status");

document.querySelectorAll("main section").forEach((section) => section.classList.add("reveal"));

if (currentYear) currentYear.textContent = String(new Date().getFullYear());

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    navLinks.classList.toggle("is-open");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

if (siteHeader) {
  const updateHeaderOnScroll = () => {
    const shouldHighlight = window.scrollY > 80;
    siteHeader.classList.toggle("scrolled", shouldHighlight);
    siteHeader.classList.toggle("is-scrolled", shouldHighlight);
  };
  updateHeaderOnScroll();
  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
}

const revealElements = document.querySelectorAll(".reveal, .reveal-up");
if ("IntersectionObserver" in window && revealElements.length) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealElements.forEach((item) => revealObserver.observe(item));
} else {
  revealElements.forEach((item) => item.classList.add("is-visible"));
}

const countUpItems = document.querySelectorAll(".count-up");
const statsContainer = document.querySelector("#sobre .stats");
if (statsContainer && countUpItems.length) {
  const animateCounter = (element) => {
    const target = Number(element.dataset.target || "0");
    const suffix = element.dataset.suffix || "";
    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const countObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          countUpItems.forEach((item) => animateCounter(item));
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );
  countObserver.observe(statsContainer);
}

if (heroCanvas instanceof HTMLCanvasElement && heroSection) {
  const ctx = heroCanvas.getContext("2d");
  const particles = [];
  const mouse = { x: -9999, y: -9999, radius: 120 };
  const count = window.innerWidth < 768 ? 30 : 54;
  const linkDistance = 130;

  if (ctx) {
    const resize = () => {
      const { width, height } = heroSection.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = width * ratio;
      heroCanvas.height = height * ratio;
      heroCanvas.style.width = `${width}px`;
      heroCanvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const seed = () => {
      particles.length = 0;
      const width = heroCanvas.clientWidth;
      const height = heroCanvas.clientHeight;
      for (let i = 0; i < count; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: Math.random() * 1.6 + 1,
          color: Math.random() > 0.5 ? "108, 99, 255" : "0, 212, 255",
        });
      }
    };

    const draw = () => {
      const width = heroCanvas.clientWidth;
      const height = heroCanvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < mouse.radius && md > 0.1) {
          p.x += ((p.x - mouse.x) / md) * 0.9;
          p.y += ((p.y - mouse.y) / md) * 0.9;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, 0.75)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const p2 = particles[j];
          const distance = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (distance < linkDistance) {
            const opacity = (1 - distance / linkDistance) * 0.3;
            ctx.strokeStyle = `rgba(${i % 2 ? "108, 99, 255" : "0, 212, 255"}, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    };

    resize();
    seed();
    draw();
    window.addEventListener("resize", () => {
      resize();
      seed();
    });

    heroCanvas.addEventListener("mousemove", (event) => {
      const rect = heroCanvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    });
    heroCanvas.addEventListener("mouseleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });
  }
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const targetId = anchor.getAttribute("href");
    if (!targetId || targetId === "#") return;
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

if (window.matchMedia("(pointer: fine)").matches) {
  const cursor = document.createElement("div");
  cursor.className = "custom-cursor";
  document.body.appendChild(cursor);
  let x = 0;
  let y = 0;
  let tx = 0;
  let ty = 0;

  window.addEventListener("mousemove", (event) => {
    tx = event.clientX;
    ty = event.clientY;
  });

  const animateCursor = () => {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  };
  animateCursor();
}

if (heroTyping instanceof HTMLElement) {
  const fullText = heroTyping.dataset.text || heroTyping.textContent || "";
  heroTyping.textContent = "";
  let index = 0;
  const type = () => {
    if (index <= fullText.length) {
      heroTyping.textContent = fullText.slice(0, index);
      index += 1;
      setTimeout(type, 22);
    }
  };
  setTimeout(type, 260);
}

const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");
if (filterButtons.length && projectCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";
      filterButtons.forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      projectCards.forEach((card) => {
        const category = card.dataset.category || "";
        const show = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });
}

document.querySelectorAll(".ripple-btn").forEach((button) => {
  button.addEventListener("click", (event) => {
    const old = button.querySelector(".ripple");
    if (old) old.remove();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const rect = button.getBoundingClientRect();
    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - rect.left - diameter / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - diameter / 2}px`;
    button.appendChild(ripple);
  });
});

if (contactForm instanceof HTMLFormElement) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!contactStatus) return;

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const formData = new FormData(contactForm);
    const payload = {
      nome: String(formData.get("nome") || ""),
      email: String(formData.get("email") || ""),
      whatsapp: String(formData.get("whatsapp") || ""),
      mensagem: String(formData.get("mensagem") || ""),
    };

    contactStatus.textContent = "Enviando...";
    contactStatus.classList.remove("is-error", "is-success");

    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = true;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data || data.ok !== true) {
        const message = data && data.error ? data.error : "Nao foi possivel enviar agora.";
        contactStatus.textContent = message;
        contactStatus.classList.add("is-error");
        return;
      }

      contactStatus.textContent = "Mensagem enviada com sucesso! Em breve retornamos.";
      contactStatus.classList.add("is-success");
      contactForm.reset();
    } catch {
      contactStatus.textContent = "Sem conexao com o servidor. Verifique se o backend esta rodando.";
      contactStatus.classList.add("is-error");
    } finally {
      if (submitButton instanceof HTMLButtonElement) {
        submitButton.disabled = false;
      }
    }
  });
}
