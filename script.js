// ===== Karvon Logistics — interactions =====

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduceMotion) document.querySelector(".map")?.pauseAnimations();

// Hide any photo that fails to load so the layout stays clean
document.querySelectorAll("img").forEach(img => img.addEventListener("error", () => img.classList.add("broken")));

// ---------- Mobile menu ----------
const burger = document.querySelector(".burger");
const navLinks = document.querySelector(".nav-links");
burger.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  })
);

// ---------- Toast ----------
const toast = document.getElementById("toast");
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

// ---------- Shipment tracking (demo data) ----------
const shipments = {
  "KRV-48213": {
    route: "Tashkent → Almaty",
    eta: "Arrives Dec 21",
    city: "Almaty",
    events: [
      { title: "Picked up", place: "Tashkent, Sergeli warehouse", time: "Dec 17, 09:40" },
      { title: "Customs cleared", place: "Yallama border post", time: "Dec 17, 16:05" },
      { title: "In transit", place: "Shymkent, Kazakhstan", time: "Dec 18, 11:20" },
      { title: "Out for delivery", place: "Almaty", time: "Expected Dec 21" },
    ],
    current: 2,
  },
  "KRV-77560": {
    route: "Samarkand → Istanbul",
    eta: "Arrives Dec 27",
    city: "Istanbul",
    events: [
      { title: "Picked up", place: "Samarkand textile park", time: "Dec 14, 08:15" },
      { title: "Customs cleared", place: "Alat border post", time: "Dec 15, 13:30" },
      { title: "Ferry crossing", place: "Caspian Sea, Turkmenbashi", time: "Dec 19, 22:00" },
      { title: "In transit", place: "Georgia, Sarpi border", time: "Expected Dec 24" },
      { title: "Delivered", place: "Istanbul, Esenyurt", time: "Expected Dec 27" },
    ],
    current: 2,
  },
};

const trackForm = document.getElementById("trackForm");
const trackInput = document.getElementById("trackInput");
const trackResult = document.getElementById("trackResult");

document.querySelectorAll(".demo-code").forEach(btn =>
  btn.addEventListener("click", () => {
    trackInput.value = btn.textContent;
    trackForm.requestSubmit();
  })
);

trackForm.addEventListener("submit", e => {
  e.preventDefault();
  const code = trackInput.value.trim().toUpperCase();

  if (!code) {
    trackResult.innerHTML = `<p class="track-error">Enter a tracking number. It starts with KRV and is printed on your waybill.</p>`;
    return;
  }
  const s = shipments[code];
  if (!s) {
    trackResult.innerHTML = `<p class="track-error">No shipment found for ${escapeHtml(code)}. Check the number on your waybill, it looks like KRV-48213.</p>`;
    return;
  }
  renderShipment(code, s);
});

function renderShipment(code, s) {
  const items = s.events.map((ev, i) => {
    const state = i < s.current ? "done" : i === s.current ? "current" : "";
    return `<li class="${state}"><b>${ev.title}</b><small>${ev.place} · ${ev.time}</small></li>`;
  }).join("");

  trackResult.innerHTML = `
    <article class="track-card">
      <header><h3>${code} · ${s.route}</h3><span class="eta">${s.eta}</span></header>
      <ol class="timeline"><span class="fill"></span>${items}</ol>
    </article>`;

  // Animate the timeline step by step
  const lis = trackResult.querySelectorAll(".timeline li");
  const fill = trackResult.querySelector(".fill");
  lis.forEach((li, i) => setTimeout(() => li.classList.add("show"), reduceMotion ? 0 : 120 * i));
  requestAnimationFrame(() => {
    const target = lis[s.current];
    fill.style.height = `${target.offsetTop + 8}px`;
  });

  // Highlight the destination on the map
  document.querySelectorAll(".city").forEach(c => {
    c.classList.toggle("flash", c.textContent.trim() === s.city);
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

// ---------- Quote calculator ----------
const cities = ["Tashkent", "Samarkand", "Almaty", "Moscow", "Istanbul", "Ürümqi"];
// Road distances in km (approximate)
const distances = {
  "Tashkent-Samarkand": 300, "Tashkent-Almaty": 810, "Tashkent-Moscow": 3350,
  "Tashkent-Istanbul": 4600, "Tashkent-Ürümqi": 1950, "Samarkand-Almaty": 1110,
  "Samarkand-Moscow": 3650, "Samarkand-Istanbul": 4300, "Samarkand-Ürümqi": 2250,
  "Almaty-Moscow": 3800, "Almaty-Istanbul": 5300, "Almaty-Ürümqi": 1050,
  "Moscow-Istanbul": 2200, "Moscow-Ürümqi": 4500, "Istanbul-Ürümqi": 6400,
};

const fromSel = document.getElementById("from");
const toSel = document.getElementById("to");
const weightInput = document.getElementById("weight");
cities.forEach(c => {
  fromSel.add(new Option(c, c));
  toSel.add(new Option(c, c));
});
fromSel.value = "Tashkent";
toSel.value = "Moscow";

const out = {
  price: document.getElementById("qPrice"),
  dist: document.getElementById("qDist"),
  days: document.getElementById("qDays"),
  vehicle: document.getElementById("qVehicle"),
  note: document.getElementById("qNote"),
};
let shownPrice = 0;

function getDistance(a, b) {
  return distances[`${a}-${b}`] ?? distances[`${b}-${a}`] ?? 0;
}

function calculate() {
  const from = fromSel.value;
  const to = toSel.value;
  const kg = Math.max(0, Number(weightInput.value) || 0);
  const express = document.querySelector('input[name="speed"]:checked').value === "express";

  if (from === to) {
    out.note.textContent = "Pick two different cities to see a price.";
    animatePrice(0);
    out.dist.textContent = out.days.textContent = out.vehicle.textContent = "—";
    return;
  }
  if (kg > 20000) {
    out.note.textContent = "Over 20,000 kg needs two trucks. Call dispatch for a split load.";
  } else {
    out.note.textContent = "";
  }

  const km = getDistance(from, to);
  const vehicle = kg <= 1500 ? "Van, 3.5 t" : kg <= 10000 ? "Rigid truck, 10 t" : "Semi-trailer, 20 t";
  const ratePerKm = kg <= 1500 ? 0.55 : kg <= 10000 ? 0.85 : 1.1;
  let price = km * ratePerKm + kg * 0.04 + 120; // +120 customs paperwork
  let days = Math.max(1, Math.ceil(km / 550));
  if (express) { price *= 1.35; days = Math.max(1, Math.ceil(days * 0.6)); }

  out.dist.textContent = `${km.toLocaleString("en-US")} km`;
  out.days.textContent = `${days} ${days === 1 ? "day" : "days"}`;
  out.vehicle.textContent = vehicle;
  animatePrice(Math.round(price / 10) * 10);
}

// Smoothly count from the old price to the new one
function animatePrice(target) {
  const start = shownPrice;
  const startTime = performance.now();
  const duration = reduceMotion ? 0 : 500;
  function frame(now) {
    const t = duration ? Math.min(1, (now - startTime) / duration) : 1;
    const eased = 1 - Math.pow(1 - t, 3);
    shownPrice = Math.round(start + (target - start) * eased);
    out.price.textContent = `$${shownPrice.toLocaleString("en-US")}`;
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

[fromSel, toSel, weightInput].forEach(el => el.addEventListener("input", calculate));
document.querySelectorAll('input[name="speed"]').forEach(r => r.addEventListener("change", calculate));
calculate();

document.getElementById("bookBtn").addEventListener("click", () => {
  if (fromSel.value === toSel.value) {
    showToast("Choose two different cities first.");
    return;
  }
  showToast(`Request sent: ${fromSel.value} → ${toSel.value}. A manager will call you within an hour.`);
});
