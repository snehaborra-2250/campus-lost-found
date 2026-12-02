import { request, escapeHTML } from "./api.js";
const itemsEl = document.querySelector("#items");
const notice = document.querySelector("#notice");
const API_ORIGIN = "http://localhost:5000";

const params = () => new URLSearchParams({
  q: document.querySelector("#search").value,
  category: document.querySelector("#category").value,
  location: document.querySelector("#location").value,
  type: document.querySelector("#type").value,
  sort: document.querySelector("#sort").value
});

async function loadItems() {
  try {
    const { items } = await request(`/items?${params()}`);
    notice.textContent = `${items.length} report(s) found`;
    itemsEl.innerHTML = items.map(item => `
      <article class="item-card">
        <span class="pill ${item.type}">${escapeHTML(item.type)}</span>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.description)}</p>
        <div class="card-meta">⌖ ${escapeHTML(item.location)} · ${escapeHTML(item.category)}<br>
        Reported by ${escapeHTML(item.reportedBy?.name || "Campus member")}</div>
        ${item.image ? `<img src="${API_ORIGIN}${item.image}" alt="Photo of ${escapeHTML(item.title)}" style="width:100%;margin-top:12px;border-radius:10px">` : ""}
        ${item.type === "found" && item.status === "open" ? `<button class="button claim" data-id="${item._id}">Claim this item</button>` : ""}
      </article>`).join("") || "<p>No reports match your search yet.</p>";

    document.querySelectorAll(".claim").forEach(button => {
      button.addEventListener("click", async () => {
        if (!localStorage.getItem("cc_token")) return location.href = "login.html";
        const message = prompt("Describe a detail that proves this item belongs to you (at least 10 characters):");
        if (!message) return;
        try {
          await request(`/claims/${button.dataset.id}`, { method: "POST", body: JSON.stringify({ message }) });
          alert("Claim submitted. Track it in your dashboard.");
        } catch (error) { alert(error.message); }
      });
    });
  } catch (error) {
    notice.textContent = error.message;
  }
}

["search", "category", "location", "type", "sort"].forEach(id => {
  document.querySelector(`#${id}`).addEventListener(id === "search" ? "input" : "change", loadItems);
});

const nav = document.querySelector("#navAuth");
if (localStorage.getItem("cc_token")) {
  nav.textContent = "Logout";
  nav.href = "#";
  nav.onclick = () => { localStorage.removeItem("cc_token"); localStorage.removeItem("cc_user"); location.reload(); };
}
loadItems();