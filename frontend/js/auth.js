import { request } from "./api.js";

const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const message = document.querySelector("#message");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const emailValue = document.querySelector("#email").value;
    const passwordValue = document.querySelector("#password").value;
    try {
      const data = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: emailValue, password: passwordValue })
      });
      localStorage.setItem("cc_token", data.token);
      localStorage.setItem("cc_user", JSON.stringify(data.user));
      location.href = data.user.role === "admin" ? "admin.html" : "dashboard.html";
    } catch (error) {
      message.textContent = error.message;
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = document.querySelector("#name").value;
    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;
    try {
      const data = await request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password })
      });
      localStorage.setItem("cc_token", data.token);
      localStorage.setItem("cc_user", JSON.stringify(data.user));
      location.href = "dashboard.html";
    } catch (error) {
      message.textContent = error.message;
    }
  });
}