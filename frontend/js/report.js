import { request, requireLogin } from "./api.js";
requireLogin();
const form = document.querySelector("#reportForm"), message = document.querySelector("#message");
form.date.value = new Date().toISOString().slice(0,10);
form.addEventListener("submit", async e => {
  e.preventDefault();
  const data = new FormData(form);
  try {
    const result = await request("/items", { method: "POST", body: data });
    message.textContent = result.possibleDuplicate ? "Report saved. Heads-up: a similar recent report may already exist. Please check the home page." : "Report submitted successfully!";
    form.reset(); form.date.value = new Date().toISOString().slice(0,10);
  } catch (err) { message.textContent = err.message; }
});