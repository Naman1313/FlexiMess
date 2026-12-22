/* Swiggy FlexiMess — Interactive 3-Role Synced Prototype
   Food for Thought 2.0 */

const COMBOS = [
  {
    id: "biryani",
    title: "Mini Dum Biryani + Mint Chaas",
    vendor: "Behrouz Biryani · FSSAI Verified",
    eta: "8:00 PM Batch Drop",
    price: 199,
  },
  {
    id: "bowl",
    title: "Paneer Tikka Rice Bowl",
    vendor: "The Bowl Company · FSSAI Verified",
    eta: "8:00 PM Batch Drop",
    price: 179,
  },
  {
    id: "wrap",
    title: "Classic Wrap + Wedges Meal",
    vendor: "Faasos · FSSAI Verified",
    eta: "8:00 PM Batch Drop",
    price: 169,
  },
];

const INITIAL_HISTORY = [
  { title: "Skipped Dinner · Block L", sub: "Dec 19 · 3:42 PM · +0.35 kg saved", amt: "+₹40", cls: "pos" },
  { title: "Batched Order · Bowl Company", sub: "Dec 19 · 8:00 PM Drop · ₹0 delivery", amt: "−₹40", cls: "neg" },
  { title: "Skipped Dinner · Block L", sub: "Dec 16 · 3:18 PM · +0.35 kg saved", amt: "+₹40", cls: "pos" },
  { title: "Banked to Weekend Dineout", sub: "Dec 14 · Valid Fri–Sun · +20% Student Off", amt: "+₹80", cls: "pos" },
];

const INITIAL_LOGS = [
  { name: "Rohan Verma (23BEE0824)", detail: "Entry Allowed · 7:12 PM · Dinner QR #FXM-4102", tag: "ALLOW", cls: "" },
  { name: "Ananya Iyer (23BIT0319)", detail: "Blocked · Skipped tonight at 2:55 PM", tag: "SKIPPED", cls: "blocked" },
  { name: "Karthik R (23BME0944)", detail: "Entry Allowed · 7:08 PM · Dinner QR #FXM-7729", tag: "ALLOW", cls: "" },
];

const BASE_DISHES = [
  { name: "Chicken / Paneer Biryani", baseRate: 4 },
  { name: "Masala Dosa Special Night", baseRate: 9 },
  { name: "Chole Bhature + Lassi", baseRate: 12 },
  { name: "Dal Tadka + Aloo Gobhi (Tonight)", baseRate: 17.4, live: true },
  { name: "Lauki Chana + Plain Dal", baseRate: 34 },
];

function createDefaultState() {
  return {
    role: "student",
    phoneTab: "home",
    skippedTonight: false,
    wallet: 80,
    dineoutBank: 80,
    skipsUsed: 3,
    maxSkips: 6,
    foodSavedKg: 1.05,
    campusSavedKg: 1420.5,
    streakCount: 4,
    staffEating: 413,
    staffSkipped: 87,
    selectedComboId: "biryani",
    groupOrder: false,
    batchDrop: true,
    cutoffSeconds: 45 * 60 + 12,
    qrSeconds: 15,
    qrSeed: 8841,
    campusSize: 2000,
    history: [...INITIAL_HISTORY],
    logs: [...INITIAL_LOGS],
  };
}

let state = createDefaultState();

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);

let toastTimer;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function formatINR(num) {
  return "₹" + Math.round(num).toLocaleString("en-IN");
}

function formatCutoff(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `Cutoff 4:00 PM · ${m}:${s}`;
}

/* ---------- Deterministic SVG QR Renderer (Zero CDN) ---------- */
function renderDynamicQR(seed, isSkipped) {
  const svg = $("dynamicQrSvg");
  const size = 21;
  const cell = 10;
  const fg = isSkipped ? "#b91c1c" : "#111827";
  let x = seed | 0;
  const rand = () => {
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    return ((x >>> 0) % 100) / 100;
  };

  const inFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  let rects = `<rect width="210" height="210" fill="#fff"/>`;

  const drawFinder = (ox, oy) => {
    rects += `<rect x="${ox * cell}" y="${oy * cell}" width="${7 * cell}" height="${7 * cell}" rx="4" fill="${fg}"/>`;
    rects += `<rect x="${(ox + 1) * cell}" y="${(oy + 1) * cell}" width="${5 * cell}" height="${5 * cell}" rx="2" fill="#fff"/>`;
    rects += `<rect x="${(ox + 2) * cell}" y="${(oy + 2) * cell}" width="${3 * cell}" height="${3 * cell}" rx="1.5" fill="${fg}"/>`;
  };

  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (inFinder(r, c)) continue;
      if (r === 7 || c === 7) continue;
      if (rand() > 0.48) {
        rects += `<rect x="${c * cell + 0.5}" y="${r * cell + 0.5}" width="${cell - 1}" height="${cell - 1}" rx="1.4" fill="${fg}"/>`;
      }
    }
  }

  svg.innerHTML = rects;
}

/* ---------- Render Functions ---------- */
function switchRole(role) {
  state.role = role;
  document.querySelectorAll(".role-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.role === role);
  });
  document.querySelectorAll(".role-view").forEach((v) => {
    v.classList.toggle("active", v.id === `view-${role}`);
  });
}

function switchPhoneTab(tab) {
  state.phoneTab = tab;
  document.querySelectorAll(".pnav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  document.querySelectorAll(".app-tab").forEach((t) => {
    t.classList.toggle("active", t.id === `tab-${tab}`);
  });
}

function renderStudentHome() {
  const card = $("heroDinnerCard");
  const badge = $("dinnerStatusBadge");
  const cta = $("heroCtaArea");

  card.classList.toggle("skipped", state.skippedTonight);
  badge.textContent = state.skippedTonight ? "SKIPPED · ₹40 UNLOCKED" : "MESS DINNER · ACTIVE";

  if (!state.skippedTonight) {
    cta.innerHTML = `
      <button class="btn-skip-main" id="skipDinnerBtn">
        Skip Dinner &amp; Unlock ₹40 FlexiCredit
      </button>
      <span class="skip-micro">Saves ~0.35 kg food · ₹20 mess rebate + ₹20 Swiggy/Rx co-fund</span>
    `;
    $("skipDinnerBtn").addEventListener("click", handleSkipDinner);
  } else {
    cta.innerHTML = `
      <div class="unlocked-box">
        <strong>₹40 FlexiCredit Added to Wallet!</strong>
        <span>Mess headcount updated live · 0.35 kg food waste avoided tonight</span>
        <div class="unlocked-actions">
          <button class="btn-white-sm" id="heroRedeemBtn">Order Dinner →</button>
          <button class="btn-outline-sm" id="undoSkipBtn">Undo Skip</button>
        </div>
      </div>
    `;
    $("heroRedeemBtn").addEventListener("click", () => switchPhoneTab("order"));
    $("undoSkipBtn").addEventListener("click", handleUndoSkip);
  }

  $("homeWalletVal").textContent = formatINR(state.wallet);
  $("homeSkipsVal").textContent = `${state.skipsUsed} / ${state.maxSkips}`;
  $("homeWasteVal").textContent = `${state.foodSavedKg.toFixed(2)} kg`;

  const remaining = state.maxSkips - state.skipsUsed;
  $("capLabel").textContent = `${remaining} left this month`;
  $("capProgressFill").style.width = `${(state.skipsUsed / state.maxSkips) * 100}%`;

  $("campusWasteTitle").textContent = `VIT saved ${state.campusSavedKg.toFixed(1)} kg this month`;
  $("streakBadge").textContent = `${state.streakCount} / 5`;

  const dots = $("streakDots").querySelectorAll("i");
  dots.forEach((d, idx) => d.classList.toggle("done", idx < state.streakCount));
}

function renderQrTab() {
  const card = $("qrStatusCard");
  const pill = $("qrStatusPill");
  const hint = $("qrHintText");
  const bar = $("qrRefreshBar");

  card.classList.toggle("skipped", state.skippedTonight);
  pill.textContent = state.skippedTonight
    ? "SKIPPED TONIGHT · ENTRY BLOCKED"
    : "MEAL ACTIVE · ENTRY ALLOWED";

  hint.textContent = state.skippedTonight
    ? "Converted to ₹40 Swiggy FlexiCredit. Anti-double-dip alert active at Block L Mess scanner."
    : "Anti-screenshot dynamic QR. Works offline in basement messes via cached TOTP token.";

  bar.classList.toggle("green", !state.skippedTonight);
  bar.classList.toggle("red", state.skippedTonight);

  $("qrTokenText").textContent = `TOKEN #FXM-${state.qrSeed}`;
  renderDynamicQR(state.qrSeed, state.skippedTonight);
}

function renderOrderTab() {
  $("orderWalletBanner").textContent = `${formatINR(state.wallet)} FlexiCredit Available`;
  $("bankDineoutBtn").disabled = state.wallet < 40;

  $("groupOrderToggle").checked = state.groupOrder;
  $("batchDropToggle").checked = state.batchDrop;

  const comboList = $("comboList");
  const mult = state.groupOrder ? 4 : 1;
  const maxDiscount = state.groupOrder ? 160 : Math.min(40, state.wallet);

  comboList.innerHTML = COMBOS.map((c) => {
    const sub = c.price * mult;
    const net = Math.max(0, sub - maxDiscount);
    const sel = c.id === state.selectedComboId ? "selected" : "";
    return `
      <div class="combo-item ${sel}" data-combo="${c.id}">
        <div>
          <strong>${state.groupOrder ? "4× " : ""}${c.title}</strong>
          <small>${c.vendor} · ${state.batchDrop ? c.eta : "Solo (~35 min)"}</small>
        </div>
        <div class="combo-price">
          <span class="mrp">₹${sub}</span>
          <span class="net">₹${net}</span>
        </div>
      </div>
    `;
  }).join("");

  comboList.querySelectorAll(".combo-item").forEach((el) => {
    el.addEventListener("click", () => {
      state.selectedComboId = el.dataset.combo;
      renderOrderTab();
    });
  });

  const chosen = COMBOS.find((c) => c.id === state.selectedComboId) || COMBOS[0];
  const subtotal = chosen.price * mult;
  const discount = state.groupOrder ? 160 : Math.min(40, state.wallet);
  const delivery = state.batchDrop ? 0 : 34;
  const total = Math.max(0, subtotal - discount + delivery);

  $("billModeTag").textContent = state.groupOrder ? "(4 Roommates)" : "(Solo)";
  $("billBatchTag").textContent = state.batchDrop ? "(8 PM Batch)" : "(Unbatched Solo)";
  $("billSubtotal").textContent = formatINR(subtotal);
  $("billDiscount").textContent = `−${formatINR(discount)}`;
  $("billDelivery").textContent = delivery === 0 ? "₹0 FREE" : formatINR(delivery);
  $("billTotal").textContent = formatINR(total);

  $("placeOrderBtn").textContent = state.batchDrop
    ? `Place Batched Order · ${formatINR(total)}`
    : `Place Solo Order · ${formatINR(total)}`;
}

function renderImpactTab() {
  $("dineoutBankAmount").textContent = `${formatINR(state.dineoutBank)} Banked`;
  $("historyList").innerHTML = state.history
    .map(
      (h) => `
      <div class="hist-item">
        <div>
          <strong>${h.title}</strong>
          <small>${h.sub}</small>
        </div>
        <span class="hist-amt ${h.cls}">${h.amt}</span>
      </div>
    `
    )
    .join("");
}

function renderStaffView() {
  $("staffEatingCount").textContent = state.staffEating;
  $("staffSkippedCount").textContent = state.staffSkipped;
  const pct = ((state.staffSkipped / 500) * 100).toFixed(1);
  $("staffSkipPct").textContent = `${pct}% opted out early`;
  $("staffWasteKg").textContent = `${(state.staffSkipped * 0.35).toFixed(1)} kg`;

  const arjunTag = $("arjunLiveTag");
  arjunTag.textContent = state.skippedTonight ? "LIVE: SKIPPED" : "LIVE: ACTIVE";
  arjunTag.className = state.skippedTonight ? "scan-tag blocked" : "scan-tag";

  $("scanLogList").innerHTML = state.logs
    .map(
      (l) => `
      <div class="log-item">
        <div>
          <strong>${l.name}</strong>
          <small>${l.detail}</small>
        </div>
        <span class="scan-tag ${l.cls}">${l.tag}</span>
      </div>
    `
    )
    .join("");
}

function renderDishChart() {
  const liveRate = ((state.staffSkipped / 500) * 100).toFixed(1);
  $("dishChart").innerHTML = BASE_DISHES.map((d) => {
    const rate = d.live ? Number(liveRate) : d.baseRate;
    const tone = rate < 11 ? "low" : rate < 22 ? "mid" : "high";
    const width = Math.min(100, (rate / 40) * 100);
    return `
      <div class="bar-row">
        <div class="bar-meta">
          <span>${d.name}</span>
          <span>${rate}% skip</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${tone}" style="width:${width}%"></div>
        </div>
      </div>
    `;
  }).join("");
}

function renderAdminSimulator() {
  const n = state.campusSize;
  const active = Math.round(n * 0.3);
  const skippedMeals = active * 5 + (state.skippedTonight ? 1 : 0);
  const wasteKg = Math.round(skippedMeals * 0.35);
  const rebatePool = skippedMeals * 20;
  const catererBonus = skippedMeals * 10;
  const orders = Math.round(skippedMeals * 0.5);
  const monthlyGmv = orders * 200;
  const netCm = orders * 14;
  const annualGmvL = (monthlyGmv * 12) / 100000;

  $("campusSizeLabel").textContent = `${n.toLocaleString("en-IN")} students`;
  $("adminBonusVal").textContent = formatINR(catererBonus);
  $("adminWasteVal").textContent = `${wasteKg.toLocaleString("en-IN")} kg`;
  $("adminGmvVal").textContent = `₹${(monthlyGmv / 100000).toFixed(2)} L`;
  $("adminOrdersFoot").textContent = `${orders.toLocaleString("en-IN")} batched orders / mo`;

  $("simActiveStudents").textContent = active.toLocaleString("en-IN");
  $("simSkippedMeals").textContent = skippedMeals.toLocaleString("en-IN");
  $("simRebatePool").textContent = formatINR(rebatePool);
  $("simCatererBonus").textContent = `+${formatINR(catererBonus)}`;
  $("simOrders").textContent = orders.toLocaleString("en-IN");
  $("simNetCm").textContent = `+${formatINR(netCm)} / mo`;
  $("simAnnualGmv").textContent = `₹${annualGmvL.toFixed(1)} L / yr`;
}

function renderAll() {
  renderStudentHome();
  renderQrTab();
  renderOrderTab();
  renderImpactTab();
  renderStaffView();
  renderDishChart();
  renderAdminSimulator();
}

/* ---------- Actions ---------- */
function handleSkipDinner() {
  if (state.skippedTonight) return;
  state.skippedTonight = true;
  state.wallet += 40;
  state.skipsUsed = Math.min(state.maxSkips, state.skipsUsed + 1);
  state.foodSavedKg += 0.35;
  state.campusSavedKg += 0.35;
  state.streakCount = Math.min(5, state.streakCount + 1);
  state.staffEating -= 1;
  state.staffSkipped += 1;
  state.qrSeed = Math.floor(1000 + Math.random() * 8999);

  state.history.unshift({
    title: "Skipped Dinner · Block L",
    sub: "Today · 3:14 PM · +0.35 kg food saved",
    amt: "+₹40",
    cls: "pos",
  });

  renderAll();
  showToast("₹40 FlexiCredit unlocked! Staff QR & Admin synced live.");
}

function handleUndoSkip() {
  if (!state.skippedTonight) return;
  state.skippedTonight = false;
  state.wallet = Math.max(0, state.wallet - 40);
  state.skipsUsed = Math.max(0, state.skipsUsed - 1);
  state.foodSavedKg = Math.max(0, state.foodSavedKg - 0.35);
  state.campusSavedKg = Math.max(0, state.campusSavedKg - 0.35);
  state.streakCount = Math.max(0, state.streakCount - 1);
  state.staffEating += 1;
  state.staffSkipped -= 1;
  state.qrSeed = Math.floor(1000 + Math.random() * 8999);

  if (state.history[0]?.sub.startsWith("Today · 3:14 PM")) {
    state.history.shift();
  }

  renderAll();
  showToast("Skip cancelled before 4:00 PM cutoff. Mess meal restored.");
}

function runGuardScan(type) {
  const box = $("scanResultBox");
  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (type === "arjun") {
    if (state.skippedTonight) {
      box.className = "scan-result block";
      box.innerHTML = `
        <div class="sr-icon">✕</div>
        <div class="sr-title">ENTRY BLOCKED — SKIPPED TONIGHT</div>
        <div class="sr-desc">Arjun Mehta (23BCE1042) converted dinner into <strong>₹40 Swiggy FlexiCredit</strong> at 3:14 PM. Prevents double-dipping.</div>
      `;
      state.logs.unshift({
        name: "Arjun Mehta (23BCE1042)",
        detail: `Fraud Alert · ${now} · Already skipped for ₹40 credit`,
        tag: "BLOCKED",
        cls: "blocked",
      });
    } else {
      box.className = "scan-result allow";
      box.innerHTML = `
        <div class="sr-icon">✓</div>
        <div class="sr-title">ALLOW ENTRY — MEAL ACTIVE</div>
        <div class="sr-desc">Arjun Mehta (23BCE1042) verified via dynamic QR #FXM-${state.qrSeed}. Marked eaten for tonight's dinner.</div>
      `;
      state.logs.unshift({
        name: "Arjun Mehta (23BCE1042)",
        detail: `Entry Allowed · ${now} · Dynamic QR #FXM-${state.qrSeed}`,
        tag: "ALLOW",
        cls: "",
      });
    }
  } else if (type === "priya") {
    box.className = "scan-result allow";
    box.innerHTML = `
      <div class="sr-icon">✓</div>
      <div class="sr-title">ALLOW ENTRY — MEAL ACTIVE</div>
      <div class="sr-desc">Priya Nair (23BDS1108) verified in 0.4s. Zero NFC hardware needed.</div>
    `;
    state.logs.unshift({
      name: "Priya Nair (23BDS1108)",
      detail: `Entry Allowed · ${now} · Dinner QR verified`,
      tag: "ALLOW",
      cls: "",
    });
  } else {
    box.className = "scan-result block";
    box.innerHTML = `
      <div class="sr-icon">!</div>
      <div class="sr-title">DUPLICATE QR DETECTED</div>
      <div class="sr-desc">Rohan Verma (23BEE0824) already checked in at 7:12 PM. Screenshot / shared pass rejected.</div>
    `;
    state.logs.unshift({
      name: "Rohan Verma (23BEE0824)",
      detail: `Duplicate Blocked · ${now} · Already scanned 7:12 PM`,
      tag: "DUPLICATE",
      cls: "warn",
    });
  }

  renderStaffView();
}

/* ---------- Wire Events ---------- */
document.querySelectorAll(".role-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchRole(btn.dataset.role));
});

document.querySelectorAll(".pnav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchPhoneTab(btn.dataset.tab));
});

document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
  btn.addEventListener("click", () => switchPhoneTab(btn.dataset.jumpTab));
});

$("simulateGuardScanBtn").addEventListener("click", () => {
  switchRole("staff");
  runGuardScan("arjun");
});

$("groupOrderToggle").addEventListener("change", (e) => {
  state.groupOrder = e.target.checked;
  renderOrderTab();
});

$("batchDropToggle").addEventListener("change", (e) => {
  state.batchDrop = e.target.checked;
  renderOrderTab();
});

$("bankDineoutBtn").addEventListener("click", () => {
  if (state.wallet < 40) return;
  state.wallet -= 40;
  state.dineoutBank += 40;
  state.history.unshift({
    title: "Banked to Weekend Dineout",
    sub: "Today · Valid Fri–Sun · Extra 20% Student Off",
    amt: "+₹40",
    cls: "pos",
  });
  renderAll();
  showToast("₹40 banked to Weekend FlexiDine Pass!");
});

$("placeOrderBtn").addEventListener("click", () => {
  const used = state.groupOrder ? 40 : Math.min(40, state.wallet);
  state.wallet = Math.max(0, state.wallet - used);
  const chosen = COMBOS.find((c) => c.id === state.selectedComboId) || COMBOS[0];
  state.history.unshift({
    title: `${state.groupOrder ? "Group Order" : "Batched Order"} · ${chosen.title}`,
    sub: `Today · ${state.batchDrop ? "8:00 PM Batch (₹0 del.)" : "Solo Drop"}`,
    amt: `−₹${state.groupOrder ? 160 : used}`,
    cls: "neg",
  });
  renderAll();
  showToast(
    state.batchDrop
      ? "Order confirmed for 8:00 PM Hostel Batch Drop (+₹14 CM)!"
      : "Solo order placed! Switch on Batch Drop to save ₹34 delivery."
  );
});

$("scanArjunBtn").addEventListener("click", () => runGuardScan("arjun"));
$("scanPriyaBtn").addEventListener("click", () => runGuardScan("priya"));
$("scanRohanBtn").addEventListener("click", () => runGuardScan("rohan"));

$("campusSlider").addEventListener("input", (e) => {
  state.campusSize = Number(e.target.value);
  renderAdminSimulator();
});

$("resetDemoBtn").addEventListener("click", () => {
  state = createDefaultState();
  $("campusSlider").value = state.campusSize;
  $("scanResultBox").className = "scan-result idle";
  $("scanResultBox").innerHTML = `
    <div class="sr-icon">◎</div>
    <div class="sr-title">Ready to scan next student</div>
    <div class="sr-desc">Select any student above to run real-time anti-fraud QR verification.</div>
  `;
  switchRole("student");
  switchPhoneTab("home");
  renderAll();
  showToast("Prototype reset to initial state.");
});

/* ---------- Live Timers ---------- */
setInterval(() => {
  if (state.cutoffSeconds > 0) state.cutoffSeconds -= 1;
  $("cutoffTimer").textContent = formatCutoff(state.cutoffSeconds);

  state.qrSeconds -= 1;
  if (state.qrSeconds <= 0) {
    state.qrSeconds = 15;
    state.qrSeed = Math.floor(1000 + Math.random() * 8999);
    renderQrTab();
  }
  $("qrTimerText").textContent = `Refreshes in ${state.qrSeconds}s`;
  $("qrRefreshBar").style.width = `${(state.qrSeconds / 15) * 100}%`;
}, 1000);

/* Initial boot */
renderAll();
