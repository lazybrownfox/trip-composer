const statusLabels = { pending: "À revoir", confirmed: "Confirmée", replaced: "Remplacée", rejected: "Rejetée" };
const kindLabels = { hero: "Hero", poi: "Lieu", food: "Plat" };
const sourceLabels = { commons: "Wikimedia Commons", openverse: "Openverse", pexels: "Pexels" };

const state = {
  entries: [],
  countries: [],
  country: null,
  city: null,
  statusFilter: "all",
  kindFilter: "all",
  source: "commons",
  availableSources: {},
  focus: null,
};

const els = {
  countryList: document.getElementById("countryList"),
  breadcrumb: document.getElementById("breadcrumb"),
  statusFilter: document.getElementById("statusFilter"),
  kindFilter: document.getElementById("kindFilter"),
  focusModeBtn: document.getElementById("focusModeBtn"),
  grid: document.getElementById("grid"),
  dropzone: document.getElementById("dropzone"),
  dropLog: document.getElementById("dropLog"),
  modal: document.getElementById("modal"),
  modalTitle: document.getElementById("modalTitle"),
  modalClose: document.getElementById("modalClose"),
  sourceTabs: document.getElementById("sourceTabs"),
  searchForm: document.getElementById("searchForm"),
  searchInput: document.getElementById("searchInput"),
  googleImagesLink: document.getElementById("googleImagesLink"),
  modalResults: document.getElementById("modalResults"),
  urlForm: document.getElementById("urlForm"),
  urlInput: document.getElementById("urlInput"),
  focusView: document.getElementById("focusView"),
  focusClose: document.getElementById("focusClose"),
  focusProgress: document.getElementById("focusProgress"),
  focusPrev: document.getElementById("focusPrev"),
  focusNext: document.getElementById("focusNext"),
  focusPhoto: document.getElementById("focusPhoto"),
  focusKind: document.getElementById("focusKind"),
  focusTitle: document.getElementById("focusTitle"),
  focusSubtitle: document.getElementById("focusSubtitle"),
  focusText: document.getElementById("focusText"),
  focusTip: document.getElementById("focusTip"),
  focusActions: document.getElementById("focusActions"),
};

async function loadManifest() {
  const response = await fetch("/api/manifest");
  const data = await response.json();
  state.entries = data.entries;
  state.countries = data.countries;
  if (!state.country) state.country = state.countries[0]?.id ?? null;
  renderSidebar();
  renderToolbar();
  renderGrid();
  if (state.focus) renderFocusCard();
}

async function loadSources() {
  const response = await fetch("/api/sources");
  state.availableSources = await response.json();
  renderSourceTabs();
}

function countsFor(entries) {
  return {
    total: entries.length,
    confirmed: entries.filter((e) => e.status === "confirmed").length,
    replaced: entries.filter((e) => e.status === "replaced").length,
  };
}

function renderSidebar() {
  els.countryList.innerHTML = "";
  state.countries.forEach((country) => {
    const countryEntries = state.entries.filter((e) => e.country === country.id);
    const c = countsFor(countryEntries);
    const block = document.createElement("div");
    block.className = "country-block";

    const btn = document.createElement("button");
    btn.className = "country-btn" + (state.country === country.id && !state.city ? " active" : "");
    btn.innerHTML = `<span>${country.country}</span><span class="count ${c.confirmed + c.replaced === c.total ? "done" : ""}">${c.confirmed + c.replaced}/${c.total}</span>`;
    btn.onclick = () => {
      state.country = country.id;
      state.city = null;
      renderSidebar();
      renderToolbar();
      renderGrid();
    };
    block.appendChild(btn);

    if (state.country === country.id) {
      country.cities.forEach((city) => {
        const cityEntries = countryEntries.filter((e) => e.cityId === city.id);
        const cc = countsFor(cityEntries);
        const cbtn = document.createElement("button");
        cbtn.className = "city-btn" + (state.city === city.id ? " active" : "");
        cbtn.innerHTML = `<span>${city.label}</span><span class="count ${cc.confirmed + cc.replaced === cc.total ? "done" : ""}">${cc.confirmed + cc.replaced}/${cc.total}</span>`;
        cbtn.onclick = () => {
          state.city = city.id;
          renderSidebar();
          renderToolbar();
          renderGrid();
        };
        block.appendChild(cbtn);
      });
    }

    els.countryList.appendChild(block);
  });
}

function renderToolbar() {
  const country = state.countries.find((c) => c.id === state.country);
  const city = country?.cities.find((c) => c.id === state.city);
  els.breadcrumb.innerHTML = `${country?.country ?? ""}${city ? " · " + city.label : ""}
    <small>${city ? "Photos et textes de cette ville" : "Toutes les villes du pays"}</small>`;

  const statuses = ["all", "pending", "confirmed", "replaced", "rejected"];
  els.statusFilter.innerHTML = "";
  statuses.forEach((s) => {
    const btn = document.createElement("button");
    btn.className = "pill" + (state.statusFilter === s ? " active" : "");
    btn.textContent = s === "all" ? "Tout" : statusLabels[s];
    btn.onclick = () => {
      state.statusFilter = s;
      renderToolbar();
      renderGrid();
    };
    els.statusFilter.appendChild(btn);
  });

  const kinds = ["all", "hero", "poi", "food"];
  els.kindFilter.innerHTML = "";
  kinds.forEach((k) => {
    const btn = document.createElement("button");
    btn.className = "pill" + (state.kindFilter === k ? " active" : "");
    btn.textContent = k === "all" ? "Tout type" : kindLabels[k];
    btn.onclick = () => {
      state.kindFilter = k;
      renderToolbar();
      renderGrid();
    };
    els.kindFilter.appendChild(btn);
  });
}

function currentEntries() {
  return state.entries.filter((e) => {
    if (e.country !== state.country) return false;
    if (state.city && e.cityId !== state.city) return false;
    if (state.statusFilter !== "all" && e.status !== state.statusFilter) return false;
    if (state.kindFilter !== "all" && e.kind !== state.kindFilter) return false;
    return true;
  });
}

function cacheBust(path, entry) {
  return `${path}?v=${entry.updatedAt ? Date.parse(entry.updatedAt) : 0}`;
}

function renderGrid() {
  const entries = currentEntries();
  els.grid.innerHTML = "";
  entries.forEach((entry) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-photo" style="background-image:url('${cacheBust(entry.path, entry)}')">
        <span class="card-kind">${kindLabels[entry.kind]}</span>
        <span class="card-status ${entry.status}">${statusLabels[entry.status]}</span>
      </div>
      <div class="card-body">
        <div class="card-title">${entry.title ?? ""}</div>
        ${entry.subtitle ? `<div class="card-subtitle">${entry.subtitle}</div>` : ""}
        ${entry.text ? `<p class="card-text">${entry.text}</p>` : ""}
        ${entry.tip ? `<p class="card-tip">💡 ${entry.tip}</p>` : ""}
        <div class="card-actions">
          <button class="btn confirm" data-action="confirm">✅ Confirmer</button>
          <button class="btn" data-action="alternates">🔍 Alternatives</button>
          <label class="btn">📤 Remplacer<input type="file" accept="image/*" data-action="upload" /></label>
          <button class="btn reject" data-action="reject">🗑 Rejeter</button>
        </div>
      </div>
    `;

    card.querySelector('[data-action="confirm"]').onclick = () => setStatus(entry.path, "confirmed");
    card.querySelector('[data-action="reject"]').onclick = () => {
      if (confirm(`Supprimer l'image de « ${entry.title} » ?`)) rejectEntry(entry.path);
    };
    card.querySelector('[data-action="alternates"]').onclick = () => openAlternates(entry);
    card.querySelector('[data-action="upload"]').onchange = (event) => {
      const file = event.target.files[0];
      if (file) uploadFile(entry, file);
    };

    els.grid.appendChild(card);
  });
}

async function setStatus(path, status) {
  await fetch("/api/status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, status }),
  });
  await loadManifest();
}

async function rejectEntry(path) {
  await fetch("/api/reject", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path }),
  });
  await loadManifest();
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadFile(entry, file) {
  const dataBase64 = await fileToBase64(file);
  await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: entry.path, kind: entry.kind, filename: file.name, dataBase64 }),
  });
  await loadManifest();
}

// --- Alternatives (recherche multi-sources + upload par URL) ---

let activeEntry = null;

function renderSourceTabs() {
  const sources = Object.keys(sourceLabels).filter((s) => state.availableSources?.[s]);
  els.sourceTabs.innerHTML = "";
  sources.forEach((s) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill" + (state.source === s ? " active" : "");
    btn.textContent = sourceLabels[s];
    btn.onclick = () => {
      state.source = s;
      renderSourceTabs();
      runSearch();
    };
    els.sourceTabs.appendChild(btn);
  });
}

function updateGoogleLink() {
  const query = els.searchInput.value.trim();
  els.googleImagesLink.href = query
    ? `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`
    : "#";
}

function openAlternates(entry) {
  activeEntry = entry;
  els.modalTitle.textContent = `Alternatives — ${entry.title}`;
  els.searchInput.value = entry.query ?? entry.title ?? "";
  els.urlInput.value = "";
  els.modalResults.innerHTML = "";
  updateGoogleLink();
  els.modal.classList.remove("hidden");
  runSearch();
}

function closeModal() {
  els.modal.classList.add("hidden");
  activeEntry = null;
}

async function runSearch() {
  const query = els.searchInput.value.trim();
  if (!query) return;
  updateGoogleLink();
  els.modalResults.innerHTML = "<p>Recherche…</p>";
  const response = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, source: state.source }),
  });
  const data = await response.json();
  els.modalResults.innerHTML = "";
  if (data.error) {
    els.modalResults.innerHTML = `<p>${data.error}</p>`;
    return;
  }
  if (!data.results?.length) {
    els.modalResults.innerHTML = "<p>Aucun résultat.</p>";
    return;
  }
  data.results.forEach((candidate) => {
    const div = document.createElement("div");
    div.className = "candidate";
    div.innerHTML = `<img src="${candidate.thumbUrl}" loading="lazy" /><small>${candidate.author} · ${candidate.license}</small>`;
    div.onclick = () => pickCandidate(candidate);
    els.modalResults.appendChild(div);
  });
}

async function pickCandidate(candidate) {
  if (!activeEntry) return;
  const entry = activeEntry;
  els.modalResults.innerHTML = "<p>Téléchargement…</p>";
  await fetch("/api/pick", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: entry.path, kind: entry.kind, candidate, source: state.source }),
  });
  closeModal();
  await loadManifest();
  if (isFocusCurrent(entry.path)) advanceFocus();
}

async function pickUrl(imageUrl) {
  if (!activeEntry) return;
  const entry = activeEntry;
  els.modalResults.innerHTML = "<p>Téléchargement…</p>";
  const response = await fetch("/api/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: entry.path, kind: entry.kind, imageUrl }),
  });
  const data = await response.json();
  if (data.error) {
    els.modalResults.innerHTML = `<p>${data.error}</p>`;
    return;
  }
  closeModal();
  await loadManifest();
  if (isFocusCurrent(entry.path)) advanceFocus();
}

els.modalClose.onclick = closeModal;
els.modal.onclick = (event) => {
  if (event.target === els.modal) closeModal();
};
els.searchForm.onsubmit = (event) => {
  event.preventDefault();
  runSearch();
};
els.urlForm.onsubmit = (event) => {
  event.preventDefault();
  const value = els.urlInput.value.trim();
  if (value) pickUrl(value);
};

// --- Upload en lot ---

function slugify(filename) {
  return filename.replace(/\.[a-zA-Z0-9]+$/, "").toLowerCase();
}

async function handleBatchFiles(files) {
  els.dropLog.innerHTML = "";
  for (const file of files) {
    const slug = slugify(file.name);
    const entry = state.entries.find((e) => e.slug.toLowerCase() === slug);
    const line = document.createElement("div");
    if (!entry) {
      line.className = "fail";
      line.textContent = `✗ ${file.name} — aucun slug correspondant`;
      els.dropLog.appendChild(line);
      continue;
    }
    try {
      const dataBase64 = await fileToBase64(file);
      await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: entry.path, kind: entry.kind, filename: file.name, dataBase64 }),
      });
      line.className = "ok";
      line.textContent = `✓ ${file.name} → ${entry.title}`;
    } catch (error) {
      line.className = "fail";
      line.textContent = `✗ ${file.name} — ${error.message}`;
    }
    els.dropLog.appendChild(line);
  }
  await loadManifest();
}

["dragenter", "dragover"].forEach((eventName) => {
  els.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    els.dropzone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  els.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    els.dropzone.classList.remove("dragover");
  });
});

els.dropzone.addEventListener("drop", (event) => {
  const files = [...(event.dataTransfer?.files ?? [])];
  if (files.length) handleBatchFiles(files);
});

// --- Mode focus (revue rapide, façon Tinder) ---
// Parcourt currentEntries() une par une, gros visuel + gros boutons ; les
// actions confirmer/rejeter/remplacer font automatiquement avancer à la suivante.

function isFocusCurrent(path) {
  return Boolean(state.focus) && state.focus.paths[state.focus.index] === path;
}

function currentFocusEntry() {
  if (!state.focus) return null;
  const path = state.focus.paths[state.focus.index];
  return state.entries.find((e) => e.path === path) ?? null;
}

function advanceFocus() {
  if (!state.focus) return;
  state.focus.index = Math.min(state.focus.index + 1, state.focus.paths.length);
  renderFocusCard();
}

function openFocusMode() {
  const entries = currentEntries();
  if (!entries.length) return;
  state.focus = { paths: entries.map((e) => e.path), index: 0 };
  els.focusView.classList.remove("hidden");
  renderFocusCard();
}

function closeFocusMode() {
  els.focusView.classList.add("hidden");
  state.focus = null;
}

function renderFocusCard() {
  if (!state.focus) return;
  const total = state.focus.paths.length;
  const { index } = state.focus;
  els.focusProgress.textContent = `${Math.min(index + 1, total)} / ${total}`;
  els.focusPrev.disabled = index <= 0;
  els.focusNext.disabled = index >= total - 1;

  const entry = currentFocusEntry();
  if (!entry) {
    els.focusPhoto.style.backgroundImage = "none";
    els.focusKind.textContent = "";
    els.focusTitle.textContent = "Tout est traité pour cette sélection 🎉";
    els.focusSubtitle.textContent = "";
    els.focusText.textContent = "";
    els.focusTip.textContent = "";
    els.focusActions.classList.add("hidden");
    return;
  }
  els.focusActions.classList.remove("hidden");
  els.focusPhoto.style.backgroundImage = `url('${cacheBust(entry.path, entry)}')`;
  els.focusKind.textContent = kindLabels[entry.kind];
  els.focusTitle.textContent = entry.title ?? "";
  els.focusSubtitle.textContent = entry.subtitle ?? "";
  els.focusText.textContent = entry.text ?? "";
  els.focusTip.textContent = entry.tip ? `💡 ${entry.tip}` : "";
}

async function focusConfirm() {
  const entry = currentFocusEntry();
  if (!entry) return;
  await setStatus(entry.path, "confirmed");
  advanceFocus();
}

async function focusReject() {
  const entry = currentFocusEntry();
  if (!entry) return;
  if (!confirm(`Supprimer l'image de « ${entry.title} » ?`)) return;
  await rejectEntry(entry.path);
  advanceFocus();
}

els.focusModeBtn.onclick = openFocusMode;
els.focusClose.onclick = closeFocusMode;
els.focusPrev.onclick = () => {
  if (!state.focus || state.focus.index <= 0) return;
  state.focus.index -= 1;
  renderFocusCard();
};
els.focusNext.onclick = () => {
  if (!state.focus || state.focus.index >= state.focus.paths.length - 1) return;
  state.focus.index += 1;
  renderFocusCard();
};
els.focusActions.querySelector('[data-action="confirm"]').onclick = focusConfirm;
els.focusActions.querySelector('[data-action="reject"]').onclick = focusReject;
els.focusActions.querySelector('[data-action="alternates"]').onclick = () => {
  const entry = currentFocusEntry();
  if (entry) openAlternates(entry);
};
els.focusActions.querySelector('[data-action="upload"]').onchange = async (event) => {
  const file = event.target.files[0];
  const entry = currentFocusEntry();
  if (file && entry) {
    await uploadFile(entry, file);
    advanceFocus();
  }
  event.target.value = "";
};

document.addEventListener("keydown", (event) => {
  if (!state.focus || els.focusView.classList.contains("hidden")) return;
  if (!els.modal.classList.contains("hidden")) return;
  switch (event.key.toLowerCase()) {
    case "y":
      focusConfirm();
      break;
    case "n":
      focusReject();
      break;
    case "a":
      els.focusActions.querySelector('[data-action="alternates"]').click();
      break;
    case "u":
      els.focusActions.querySelector('[data-action="upload"]').click();
      break;
    case "arrowright":
      els.focusNext.click();
      break;
    case "arrowleft":
      els.focusPrev.click();
      break;
    case "escape":
      closeFocusMode();
      break;
  }
});

loadManifest();
loadSources();
