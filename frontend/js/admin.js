import { request, requireLogin, logout, escapeHTML } from "./api.js";

requireLogin();
document.querySelector("#logout").addEventListener("click", logout);

async function load() {
  const stats = await request("/admin/stats");
  document.querySelector("#stats").innerHTML = Object.entries(stats)
    .map(([key, value]) => `<div class="stat"><strong>${value}</strong><span>${escapeHTML(key)}</span></div>`)
    .join("");

  const [{ claims }, { items }] = await Promise.all([
    request("/claims"),
    request("/admin/items")
  ]);

  document.querySelector("#claims").innerHTML = claims.map(claim => `
    <article class="stack-card">
      <h3>${escapeHTML(claim.item?.title || "Item")}</h3>
      <p>Claim by ${escapeHTML(claim.claimant?.name || "Student")}: ${escapeHTML(claim.message)}</p>
      <span class="pill ${claim.status}">${escapeHTML(claim.status)}</span>
      ${claim.status === "pending" ? `
        <button class="button" data-claim="${claim._id}" data-status="approved">Approve</button>
        <button class="button" data-claim="${claim._id}" data-status="rejected">Reject</button>` : ""}
    </article>`).join("") || "<p>No claims yet.</p>";

  document.querySelector("#items").innerHTML = items.map(item => `
    <article class="stack-card">
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.type)} · ${escapeHTML(item.location)} · Reported by ${escapeHTML(item.reportedBy?.name || "Student")}</p>
      <label>Item status
        <select data-item="${item._id}" class="item-status">
          ${["open", "claimed", "returned"].map(status => `<option value="${status}" ${item.status === status ? "selected" : ""}>${status}</option>`).join("")}
        </select>
      </label>
      <button class="button" data-delete-item="${item._id}">Delete listing</button>
    </article>`).join("") || "<p>No listings yet.</p>";

  document.querySelectorAll("[data-claim]").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        await request(`/claims/${button.dataset.claim}/review`, {
          method: "PATCH",
          body: JSON.stringify({ status: button.dataset.status })
        });
        await load();
      } catch (error) { showMessage(error.message); }
    });
  });

  document.querySelectorAll(".item-status").forEach(select => {
    select.addEventListener("change", async () => {
      try {
        await request(`/admin/items/${select.dataset.item}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: select.value })
        });
        showMessage("Item status updated.");
      } catch (error) { showMessage(error.message); }
    });
  });

  document.querySelectorAll("[data-delete-item]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Delete this listing and its claims?")) return;
      try {
        await request(`/admin/items/${button.dataset.deleteItem}`, { method: "DELETE" });
        await load();
      } catch (error) { showMessage(error.message); }
    });
  });
}

function showMessage(text) {
  document.querySelector("#message").textContent = text;
}

load().catch(error => showMessage(error.message));