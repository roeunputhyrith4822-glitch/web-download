"use strict";

const STORAGE_KEY = "rith_game_download_v2";
const DEFAULT_GAMES = [
  {
    id: 1,
    name: "SUNSET BLOCKS 8×8",
    image: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=600",
    platform: "Web",
    category: "Puzzle",
    version: "1.0",
    size: "Web",
    description: "Play the block puzzle game online.",
    playUrl: "https://roeunputhyrith4822-glitch.github.io/game1/",
    downloadUrl: "",
    status: "Published",
    plays: 0,
    downloads: 0
  },
  {
    id: 2,
    name: "Roblox",
    image: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=600",
    platform: "Android",
    category: "Adventure",
    version: "Latest",
    size: "Varies",
    description: "Explore experiences created by the community.",
    playUrl: "",
    downloadUrl: "https://play.google.com/store/apps/details?id=com.roblox.client",
    status: "Published",
    plays: 0,
    downloads: 0
  }
];

// DEMO ONLY: credentials in browser JavaScript are NOT secure.
// Add real server-side authentication before publishing this admin panel.
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Rith123";

let games = loadGames();
let currentCategory = "All";
let isAdmin = false;

const $ = id => document.getElementById(id);

function loadGames() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return [...DEFAULT_GAMES];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_GAMES];
  } catch (error) {
    console.error("Could not load saved games:", error);
    return [...DEFAULT_GAMES];
  }
}

function saveGames() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    return true;
  } catch (error) {
    alert("Could not save. Browser storage may be full. Use a smaller image.");
    console.error(error);
    return false;
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function safeURL(value = "") {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function normalizeGame(game) {
  return {
    ...game,
    plays: Number(game.plays || 0),
    downloads: Number(game.downloads || 0),
    status: game.status || "Published",
    playUrl: game.playUrl || "",
    downloadUrl: game.downloadUrl || ""
  };
}

function updateStats() {
  const published = games.filter(game => game.status === "Published");
  $("gameCount").textContent = published.length;
  $("playCount").textContent = published.reduce((sum, game) => sum + Number(game.plays || 0), 0);
  $("downloadCount").textContent = published.reduce((sum, game) => sum + Number(game.downloads || 0), 0);
  $("adminCount").textContent = games.length;
}

function renderGames() {
  const search = $("searchInput").value.toLowerCase().trim();
  const visibleGames = games.map(normalizeGame).filter(game => {
    if (game.status !== "Published") return false;
    const matchesSearch = [game.name, game.platform, game.category, game.description]
      .some(value => String(value || "").toLowerCase().includes(search));
    const matchesCategory = currentCategory === "All" ||
      game.platform === currentCategory || game.category === currentCategory;
    return matchesSearch && matchesCategory;
  });

  $("emptyMessage").hidden = visibleGames.length !== 0;
  $("gameList").innerHTML = visibleGames.map(game => {
    const image = safeURL(game.image) || "https://placehold.co/600x400/171820/ffffff?text=GAME";
    return `
      <article class="game-card">
        <img src="${escapeHTML(image)}" alt="${escapeHTML(game.name)}" loading="lazy"
          onerror="this.onerror=null;this.src='https://placehold.co/600x400/171820/ffffff?text=GAME'">
        <div class="game-info">
          <h3>${escapeHTML(game.name)}</h3>
          <p>${escapeHTML(game.description || "No description available.")}</p>
          <div class="game-meta">${escapeHTML(game.platform)} · ${escapeHTML(game.category)}</div>
          <div class="game-meta">Version: ${escapeHTML(game.version || "N/A")} · ${escapeHTML(game.size || "N/A")}</div>
          <div class="game-meta">▶ ${game.plays} Plays · ↓ ${game.downloads} Download clicks</div>
          ${game.playUrl ? `<button class="download-btn" type="button" data-play="${game.id}">▶ PLAY NOW</button>` : ""}
          ${game.downloadUrl ? `<button class="download-btn secondary-action" type="button" data-download="${game.id}">↓ DOWNLOAD</button>` : ""}
        </div>
      </article>`;
  }).join("");

  updateStats();
  renderAdminGames();
}

function openModal(id) {
  $(id).classList.add("show");
  $(id).setAttribute("aria-hidden", "false");
}
function closeModal(id) {
  $(id).classList.remove("show");
  $(id).setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => closeModal(button.dataset.close));
});
document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal.id);
  });
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") document.querySelectorAll(".modal.show").forEach(modal => closeModal(modal.id));
});

$("adminOpen").addEventListener("click", () => openModal(isAdmin ? "adminModal" : "loginModal"));

$("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  if ($("adminUser").value === ADMIN_USERNAME && $("adminPass").value === ADMIN_PASSWORD) {
    isAdmin = true;
    $("loginError").textContent = "";
    $("loginForm").reset();
    closeModal("loginModal");
    renderAdminGames();
    openModal("adminModal");
  } else {
    $("loginError").textContent = "Incorrect username or password.";
  }
});

$("logoutBtn").addEventListener("click", () => {
  isAdmin = false;
  resetGameForm();
  closeModal("adminModal");
});

$("searchInput").addEventListener("input", renderGames);
document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    currentCategory = button.dataset.category;
    renderGames();
  });
});

// Delegate card actions.
$("gameList").addEventListener("click", event => {
  const playButton = event.target.closest("[data-play]");
  const downloadButton = event.target.closest("[data-download]");
  if (!playButton && !downloadButton) return;

  const id = Number((playButton || downloadButton).dataset.play || (playButton || downloadButton).dataset.download);
  const game = games.find(item => Number(item.id) === id);
  if (!game) return;

  const isPlay = Boolean(playButton);
  const url = safeURL(isPlay ? game.playUrl : game.downloadUrl);
  if (!url) {
    alert(isPlay ? "This game has no valid Play URL." : "This game has no valid Download URL.");
    return;
  }

  // Open immediately from the click gesture to avoid popup blockers.
  window.open(url, "_blank", "noopener,noreferrer");
  const previous = { plays: game.plays, downloads: game.downloads };
  if (isPlay) game.plays = Number(game.plays || 0) + 1;
  else game.downloads = Number(game.downloads || 0) + 1;

  if (!saveGames()) {
    game.plays = previous.plays;
    game.downloads = previous.downloads;
  }
  renderGames();
});

function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Please choose a valid image file."));
      return;
    }
    if (file.size > 1024 * 1024) {
      reject(new Error("Image must be 1 MB or smaller for this browser demo."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

$("gameForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!isAdmin) return;

  const editId = $("editId").value;
  const oldGame = editId ? games.find(game => Number(game.id) === Number(editId)) : null;
  const name = $("gameName").value.trim();
  const imageURL = safeURL($("gameImage").value.trim());
  const file = $("gameImageFile").files[0];
  let image = imageURL || (oldGame ? oldGame.image : "");

  try {
    if (file) image = await readImage(file);
  } catch (error) {
    alert(error.message);
    return;
  }

  const playUrl = safeURL($("gamePlayUrl").value.trim());
  const downloadUrl = safeURL($("gameDownload").value.trim());

  if (!name || !image || (!playUrl && !downloadUrl)) {
    alert("Enter a game name, a cover image URL or upload, and at least one valid Play or Download URL.");
    return;
  }

  const game = normalizeGame({
    id: oldGame ? oldGame.id : Date.now(),
    name,
    image,
    platform: $("gamePlatform").value,
    category: $("gameCategory").value,
    version: $("gameVersion").value.trim(),
    size: $("gameSize").value.trim(),
    description: $("gameDescription").value.trim(),
    playUrl,
    downloadUrl,
    status: $("gameStatus").value,
    plays: oldGame ? oldGame.plays : 0,
    downloads: oldGame ? oldGame.downloads : 0
  });

  const previous = [...games];
  if (oldGame) games = games.map(item => item.id === oldGame.id ? game : item);
  else games.unshift(game);

  if (!saveGames()) {
    games = previous;
    return;
  }

  resetGameForm();
  renderGames();
  alert(oldGame ? "Game updated successfully." : "Game added successfully.");
});

function editGame(id) {
  if (!isAdmin) return;
  const game = games.find(item => Number(item.id) === Number(id));
  if (!game) return;

  $("editId").value = game.id;
  $("gameName").value = game.name || "";
  $("gameImage").value = String(game.image || "").startsWith("data:") ? "" : (game.image || "");
  $("gameImageFile").value = "";
  $("gamePlayUrl").value = game.playUrl || "";
  $("gameDownload").value = game.downloadUrl || "";
  $("gamePlatform").value = game.platform || "Web";
  $("gameCategory").value = game.category || "Other";
  $("gameVersion").value = game.version || "";
  $("gameSize").value = game.size || "";
  $("gameDescription").value = game.description || "";
  $("gameStatus").value = game.status || "Published";
  $("formTitle").textContent = "EDIT GAME";
  $("saveGameBtn").textContent = "SAVE CHANGES";
  $("cancelEdit").hidden = false;
  $("gameForm").scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteGame(id) {
  if (!isAdmin) return;
  const game = games.find(item => Number(item.id) === Number(id));
  if (!game || !confirm(`Delete "${game.name}"?`)) return;

  const previous = [...games];
  games = games.filter(item => Number(item.id) !== Number(id));
  if (!saveGames()) {
    games = previous;
    return;
  }
  resetGameForm();
  renderGames();
}

function renderAdminGames() {
  if (!$("adminGameList")) return;
  $("adminGameList").innerHTML = games.length ? games.map(game => `
    <div class="admin-item">
      <span>${escapeHTML(game.name)} <small>· ${escapeHTML(game.status || "Published")}</small></span>
      <div class="admin-actions">
        <button type="button" data-edit="${Number(game.id)}">EDIT</button>
        <button type="button" class="delete" data-delete="${Number(game.id)}">DELETE</button>
      </div>
    </div>`).join("") : '<p class="hint">No games added yet.</p>';
}

$("adminGameList").addEventListener("click", event => {
  const edit = event.target.closest("[data-edit]");
  const remove = event.target.closest("[data-delete]");
  if (edit) editGame(edit.dataset.edit);
  if (remove) deleteGame(remove.dataset.delete);
});

function resetGameForm() {
  $("gameForm").reset();
  $("editId").value = "";
  $("formTitle").textContent = "ADD NEW GAME";
  $("saveGameBtn").textContent = "ADD GAME";
  $("cancelEdit").hidden = true;
}
$("cancelEdit").addEventListener("click", resetGameForm);

$("year").textContent = new Date().getFullYear();
renderGames();
