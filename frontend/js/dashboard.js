import { request, requireLogin, logout, escapeHTML } from "./api.js";
requireLogin();
document.querySelector("#logout").addEventListener("click", logout);
async function load() {
  const [itemsData, claimsData] = await Promise.all([request("/items/mine"), request("/claims/mine")]);
  document.querySelector("#myItems").innerHTML = itemsData.items.map(i => `<article class="stack-card"><h3>${escapeHTML(i.title)}</h3><p>${escapeHTML(i.type)} · ${escapeHTML(i.location)}</p><span class="pill">${escapeHTML(i.status)}</span></article>`).join("") || "<p>No reports yet.</p>";
  document.querySelector("#myClaims").innerHTML = claimsData.claims.map(c => `<article class="stack-card"><h3>${escapeHTML(c.item?.title || "Removed item")}</h3><p>${escapeHTML(c.message)}</p><span class="pill ${c.status}">${escapeHTML(c.status)}</span></article>`).join("") || "<p>No claims yet.</p>";
}
load().catch(e => document.querySelector("#message").textContent = e.message);