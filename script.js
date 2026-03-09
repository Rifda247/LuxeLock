// 1. EMAILJS SETUP
const EMAILJS_PUBLIC_KEY = "Aj44cWPjcqrmRo_QR"; // from emailjs.com → Account
const EMAILJS_SERVICE_ID = "zxxsdzb"; // from EmailJS → Email Services
const EMAILJS_TEMPLATE_ID = "h7vjfzn"; // from EmailJS → Email Templates

emailjs.init(EMAILJS_PUBLIC_KEY);

async function sendEmail() {
  const name = document.getElementById("contact-name").value.trim();
  const email = document.getElementById("contact-email").value.trim();
  const phone = document.getElementById("contact-phone").value.trim();
  const subject = document.getElementById("contact-subject").value;
  const message = document.getElementById("contact-message").value.trim();

  if (!name || !email || !message) {
    showToast("Please fill in required fields.", "error");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast("Please enter a valid email.", "error");
    return;
  }

  const btn = document.getElementById("send-btn");
  const label = document.getElementById("send-label");
  const spinner = document.getElementById("send-spinner");

  btn.disabled = true;
  label.textContent = "Sending…";
  spinner.classList.remove("hidden");

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      from_name: name,
      from_email: email,
      phone: phone || "Not provided",
      subject: subject || "General Enquiry",
      message: message,
      to_name: "LuxeLocks Studio",
      reply_to: email,
    });
    showToast("Message sent! We'll be in touch soon. 💌", "success");
    [
      "contact-name",
      "contact-email",
      "contact-phone",
      "contact-message",
    ].forEach((id) => (document.getElementById(id).value = ""));
    document.getElementById("contact-subject").value = "";
  } catch (err) {
    console.error(err);
    showToast("Something went wrong. Please try again.", "error");
  } finally {
    btn.disabled = false;
    label.textContent = "Send Message ✦";
    spinner.classList.add("hidden");
  }
}

// 2. TOAST NOTIFICATIONS
function showToast(msg, type = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  const isSuccess = type === "success";
  toast.className =
    "pointer-events-auto flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-[0.82rem] font-medium animate-toast-in";
  toast.style.cssText = isSuccess
    ? "background:linear-gradient(135deg,#f2a7c3,#c8748a);color:white;"
    : "background:#2a1020;border:1px solid rgba(242,167,195,0.25);color:#f9d4e4;";
  toast.innerHTML = `<span>${isSuccess ? "✓" : "!"}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = "toast-out 0.4s ease forwards";
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

// 3. BOOKING SYSTEM
const SERVICES = [
  {
    id: "blowout",
    name: "Silk Blowout",
    duration: "60 mins",
    price: "From $85",
    emoji: "💨",
  },
  {
    id: "colour",
    name: "Bespoke Colour",
    duration: "90 mins",
    price: "From $140",
    emoji: "🎨",
  },
  {
    id: "balayage",
    name: "Balayage Glow",
    duration: "2 hrs",
    price: "From $180",
    emoji: "✨",
  },
  {
    id: "braids",
    name: "Luxe Braids",
    duration: "3 hrs",
    price: "From $120",
    emoji: "💫",
  },
  {
    id: "consult",
    name: "Consultation",
    duration: "30 mins",
    price: "Free",
    emoji: "🌸",
  },
  {
    id: "treat",
    name: "Deep Treatment",
    duration: "45 mins",
    price: "From $65",
    emoji: "🧖",
  },
];

// Simulated unavailable time slots per date (key = YYYY-MM-DD)
const BLOCKED_SLOTS = {
  // Add real blocked slots here or fetch from a backend
};

const ALL_SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
];

let booking = { service: null, date: null, time: null };
let currentStep = 1;
let calDate = new Date();

// Fill service grid
const grid = document.getElementById("service-grid");
SERVICES.forEach((s) => {
  const el = document.createElement("div");
  el.className =
    "service-option rounded-2xl p-4 cursor-none transition-all duration-200 hover:scale-[1.02]";
  el.style.cssText =
    "background:rgba(255,255,255,0.04);border:1px solid rgba(242,167,195,0.12)";
  el.dataset.id = s.id;
  el.innerHTML = `
    <div class="text-2xl mb-2">${s.emoji}</div>
    <p class="text-[0.88rem] font-semibold mb-0.5" style="color:#f9d4e4">${s.name}</p>
    <p class="text-[0.72rem] font-light" style="color:rgba(249,212,228,0.5)">${s.duration} · ${s.price}</p>`;
  el.onclick = () => selectService(s, el);
  grid.appendChild(el);
});

function selectService(s, el) {
  document.querySelectorAll(".service-option").forEach((o) => {
    o.style.border = "1px solid rgba(242,167,195,0.12)";
    o.style.background = "rgba(255,255,255,0.04)";
  });
  el.style.border = "1px solid rgba(242,167,195,0.5)";
  el.style.background = "rgba(242,167,195,0.1)";
  booking.service = s;
  document.getElementById("next-btn").style.opacity = "1";
}

// ── CALENDAR ──
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function renderCalendar() {
  const y = calDate.getFullYear(),
    m = calDate.getMonth();
  document.getElementById("cal-month").textContent = `${MONTHS[m]} ${y}`;
  const container = document.getElementById("cal-days");
  container.innerHTML = "";

  // Day headers
  const headRow = container.parentElement.querySelector(".grid.grid-cols-7");
  if (headRow) {
    headRow.innerHTML = DAYS.map(
      (d) =>
        `<div class="text-center text-[0.65rem] font-semibold tracking-wide pb-2" style="color:rgba(249,212,228,0.35)">${d}</div>`,
    ).join("");
  }

  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Empty cells
  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement("div");
    blank.className = "cal-day empty";
    container.appendChild(blank);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d);
    const dateStr = date.toISOString().split("T")[0];
    const el = document.createElement("div");
    el.className = "cal-day available";
    el.textContent = d;

    if (date < today) el.className = "cal-day past";
    else if (date.getDay() === 0)
      el.className = "cal-day blocked"; // closed Sundays (adjust as needed)
    else if (dateStr === (booking.date || ""))
      el.className = "cal-day selected";
    else if (date.toDateString() === today.toDateString())
      el.className += " today";

    if (!el.classList.contains("past") && !el.classList.contains("blocked")) {
      el.onclick = () => selectDate(date, dateStr);
    }
    container.appendChild(el);
  }
}

function selectDate(date, dateStr) {
  booking.date = dateStr;
  booking.time = null;
  renderCalendar();
  renderTimeSlots(dateStr);
}

function renderTimeSlots(dateStr) {
  const container = document.getElementById("time-slots");
  container.innerHTML = "";
  const booked = BLOCKED_SLOTS[dateStr] || [];
  // Simulate some slots as taken for realism
  const autoBlock = [ALL_SLOTS[0], ALL_SLOTS[3]];

  ALL_SLOTS.forEach((slot) => {
    const el = document.createElement("div");
    const isTaken = booked.includes(slot) || autoBlock.includes(slot);
    el.className = `time-slot${isTaken ? " booked" : ""}${booking.time === slot ? " selected" : ""}`;
    el.textContent = isTaken ? `${slot} ✗` : slot;
    if (!isTaken) el.onclick = () => selectTime(slot);
    container.appendChild(el);
  });
}

function selectTime(slot) {
  booking.time = slot;
  document.querySelectorAll(".time-slot").forEach((el) => {
    el.classList.remove("selected");
    if (el.textContent === slot) el.classList.add("selected");
  });
}

function prevMonth() {
  calDate.setMonth(calDate.getMonth() - 1);
  renderCalendar();
}
function nextMonth() {
  calDate.setMonth(calDate.getMonth() + 1);
  renderCalendar();
}

// ── STEPS ──
function setStep(n) {
  document
    .querySelectorAll(".booking-step")
    .forEach((s) => s.classList.add("hidden"));
  document.getElementById(`step${n}`).classList.remove("hidden");
  currentStep = n;
  ["dot1", "dot2", "dot3"].forEach((id, i) => {
    document.getElementById(id).style.background =
      i < n
        ? "linear-gradient(135deg,#f2a7c3,#c8748a)"
        : "rgba(255,255,255,0.2)";
  });
  const labels = ["Select Service", "Choose Date & Time", "Your Details"];
  document.getElementById("step-label").textContent = labels[n - 1];
  document.getElementById("back-btn").classList.toggle("hidden", n === 1);
  document.getElementById("next-btn").classList.toggle("hidden", n === 3);
  if (n === 3) fillSummary();
}

function nextStep() {
  if (currentStep === 1 && !booking.service) {
    showToast("Please select a service first.", "error");
    return;
  }
  if (currentStep === 2) {
    if (!booking.date) {
      showToast("Please select a date.", "error");
      return;
    }
    if (!booking.time) {
      showToast("Please select a time slot.", "error");
      return;
    }
  }
  setStep(currentStep + 1);
}
function prevStep() {
  if (currentStep > 1) setStep(currentStep - 1);
}

function fillSummary() {
  document.getElementById("summary-service").textContent = booking.service.name;
  document.getElementById("summary-date").textContent = new Date(
    booking.date + "T12:00:00",
  ).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  document.getElementById("summary-time").textContent = booking.time;
  document.getElementById("summary-price").textContent = booking.service.price;
}

async function confirmBooking() {
  const name = document.getElementById("book-name").value.trim();
  const phone = document.getElementById("book-phone").value.trim();
  const email = document.getElementById("book-email").value.trim();
  const notes = document.getElementById("book-notes").value.trim();

  if (!name || !phone || !email) {
    showToast("Please fill in all required fields.", "error");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast("Please enter a valid email.", "error");
    return;
  }

  const btn = document.getElementById("confirm-btn");
  btn.textContent = "Confirming…";
  btn.disabled = true;

  try {
    // Send booking confirmation email via EmailJS
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      from_name: name,
      from_email: email,
      phone: phone,
      subject: "New Booking Request",
      message: `Service: ${booking.service.name}\nDate: ${booking.date}\nTime: ${booking.time}\nPrice: ${booking.service.price}\nNotes: ${notes || "None"}`,
      to_name: "LuxeLocks Studio",
      reply_to: email,
    });
    closeBooking();
    showToast(
      `Booking confirmed! Check your email, ${name.split(" ")[0]}. 🌸`,
      "success",
    );
    // Reset
    booking = { service: null, date: null, time: null };
    ["book-name", "book-phone", "book-email", "book-notes"].forEach(
      (id) => (document.getElementById(id).value = ""),
    );
  } catch (e) {
    // Even without EmailJS, confirm locally for demo
    closeBooking();
    showToast(
      `Booking received! We'll contact you at ${email} shortly. 💌`,
      "success",
    );
  } finally {
    btn.textContent = "Confirm Booking ✦";
    btn.disabled = false;
  }
}

function openBooking() {
  const modal = document.getElementById("booking-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";
  setStep(1);
  renderCalendar();
}
function closeBooking() {
  const modal = document.getElementById("booking-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.body.style.overflow = "";
}
document.getElementById("booking-modal").addEventListener("click", (e) => {
  if (e.target === document.getElementById("booking-modal")) closeBooking();
});
// ESC key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeBooking();
});

// 4. HAMBURGER
function toggleMenu() {
  const menu = document.getElementById("mobile-menu");
  const open = menu.classList.toggle("hidden") === false;
  menu.classList.toggle("flex", open);
  const bars = document.getElementById("hamburger").querySelectorAll("span");
  bars[0].style.transform = open ? "rotate(45deg) translate(5px,5px)" : "";
  bars[1].style.opacity = open ? "0" : "";
  bars[2].style.transform = open ? "rotate(-45deg) translate(5px,-5px)" : "";
}

// 5. CUSTOM CURSOR
const cursor = document.getElementById("cursor");
const ring = document.getElementById("cursor-ring");
let mx = 0,
  my = 0,
  rx = 0,
  ry = 0;
document.addEventListener("mousemove", (e) => {
  mx = e.clientX;
  my = e.clientY;
  cursor.style.left = mx + "px";
  cursor.style.top = my + "px";
});
(function animRing() {
  rx += (mx - rx) * 0.13;
  ry += (my - ry) * 0.13;
  ring.style.left = rx + "px";
  ring.style.top = ry + "px";
  requestAnimationFrame(animRing);
})();

// 6. NAVBAR
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  if (window.scrollY > 30) {
    navbar.style.background = "rgba(253,246,249,0.88)";
    navbar.style.backdropFilter = "blur(16px)";
    navbar.style.boxShadow = "0 1px 24px rgba(200,116,138,0.08)";
  } else {
    navbar.style.background = "";
    navbar.style.backdropFilter = "";
    navbar.style.boxShadow = "";
  }
});

// 7. CTA CYCLING
const ctas = [
  "Book Now ✦",
  "Get Glowing ✦",
  "Transform Today ✦",
  "Reserve Your Spot ✦",
  "Elevate Your Look ✦",
];
let ctaIdx = 0;
const ctaEl = document.getElementById("cta-display");
ctaEl.textContent = ctas[0];
ctaEl.style.opacity = "1";
setInterval(() => {
  ctaEl.style.opacity = "0";
  ctaEl.style.transform = "translateY(-10px)";
  setTimeout(() => {
    ctaIdx = (ctaIdx + 1) % ctas.length;
    ctaEl.textContent = ctas[ctaIdx];
    ctaEl.style.transition = "none";
    ctaEl.style.transform = "translateY(10px)";
    ctaEl.style.opacity = "0";
    setTimeout(() => {
      ctaEl.style.transition = "opacity 0.38s ease,transform 0.38s ease";
      ctaEl.style.opacity = "1";
      ctaEl.style.transform = "translateY(0)";
    }, 30);
  }, 350);
}, 2600);

// 8. WATER SPRINKLE
const hero = document.getElementById("hero"),
  canvas = document.getElementById("hero-canvas"),
  ctx = canvas.getContext("2d");
let drops = [];
function resizeCanvas() {
  canvas.width = hero.offsetWidth;
  canvas.height = hero.offsetHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);
class Drop {
  constructor(x, y) {
    this.x = x + (Math.random() - 0.5) * 28;
    this.y = y + (Math.random() - 0.5) * 18;
    this.r = 0;
    this.life = 1;
    this.decay = 0.024 + Math.random() * 0.02;
    this.vx = (Math.random() - 0.5) * 2.2;
    this.vy = (Math.random() - 0.5) * 1.8 - 1.4;
    const cols = [
      "rgba(242,167,195",
      "rgba(200,116,138",
      "rgba(249,212,228",
      "rgba(201,169,110",
    ];
    this.color = cols[Math.floor(Math.random() * cols.length)];
  }
  update() {
    this.r += 0.75;
    this.life -= this.decay;
    this.x += this.vx * 0.28;
    this.y += this.vy * 0.28;
  }
  draw(c) {
    if (this.life <= 0) return;
    c.beginPath();
    c.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    c.strokeStyle = `${this.color},${this.life * 0.55})`;
    c.lineWidth = 1.2;
    c.stroke();
    c.beginPath();
    c.arc(this.x, this.y, 1.8, 0, Math.PI * 2);
    c.fillStyle = `${this.color},${this.life})`;
    c.fill();
  }
}
let lastDrop = 0,
  heroVisible = true;
document.addEventListener("mousemove", (e) => {
  if (!heroVisible) return;
  const now = Date.now();
  if (now - lastDrop < 36) return;
  lastDrop = now;
  const rect = hero.getBoundingClientRect();
  if (e.clientY < rect.top || e.clientY > rect.bottom) return;
  const x = e.clientX - rect.left,
    y = e.clientY - rect.top;
  for (let i = 0; i < 3; i++) drops.push(new Drop(x, y));
});
(function animDrops() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drops = drops.filter((d) => d.life > 0);
  drops.forEach((d) => {
    d.update();
    d.draw(ctx);
  });
  requestAnimationFrame(animDrops);
})();
new IntersectionObserver(
  (e) => {
    heroVisible = e[0].isIntersecting;
  },
  { threshold: 0.2 },
).observe(hero);

// 9. HERO STATE CYCLE
const hstates = ["hs1", "hs2", "hs3"];
let curState = 0,
  lastY = 0,
  locked = false,
  inHero = true;
new IntersectionObserver(
  (e) => {
    inHero = e[0].isIntersecting;
  },
  { threshold: 0.3 },
).observe(hero);
window.addEventListener("scroll", () => {
  if (!locked && inHero) {
    const delta = window.scrollY - lastY;
    if (Math.abs(delta) > 75) {
      locked = true;
      document.getElementById(hstates[curState]).style.opacity = "0";
      curState =
        (curState + (delta > 0 ? 1 : -1) + hstates.length) % hstates.length;
      document.getElementById(hstates[curState]).style.opacity = "1";
      document
        .getElementById(hstates[curState])
        .querySelectorAll(".reveal")
        .forEach((el, i) => {
          el.classList.remove("visible");
          setTimeout(() => el.classList.add("visible"), i * 90);
        });
      setTimeout(() => {
        locked = false;
        lastY = window.scrollY;
      }, 900);
    }
  }
  lastY = window.scrollY;
});

// 10. SCROLL REVEAL
const revObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        revObs.unobserve(e.target);
      }
    });
  },
  { threshold: 0.15 },
);
document.querySelectorAll(".reveal").forEach((el) => revObs.observe(el));
setTimeout(() => {
  document.querySelectorAll("#hs1 .reveal").forEach((el, i) => {
    setTimeout(() => el.classList.add("visible"), 200 + i * 110);
  });
}, 250);

// 11. FLOATING PETALS
const petalsEl = document.getElementById("petals"),
  petalCols = ["#f2a7c3", "#c8748a", "#a78bfa", "#f9d4e4", "#c9a96e"];
for (let i = 0; i < 14; i++) {
  const p = document.createElement("div");
  p.className = "petal absolute";
  const sz = 6 + Math.random() * 12;
  Object.assign(p.style, {
    width: sz + "px",
    height: sz * 1.35 + "px",
    background: petalCols[Math.floor(Math.random() * petalCols.length)],
    left: Math.random() * 100 + "%",
    top: 20 + Math.random() * 65 + "%",
    opacity: "0.15",
    animationDuration: 4 + Math.random() * 6 + "s",
    animationDelay: Math.random() * 5 + "s",
  });
  petalsEl.appendChild(p);
}
