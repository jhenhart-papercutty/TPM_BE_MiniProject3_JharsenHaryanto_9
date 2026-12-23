import { Login, Register } from "./data/auth.js";

// auth.html?mode=register shows Register, anything else shows Login
const isRegister =
    new URLSearchParams(window.location.search).get("mode") === "register";

const titleEl = document.querySelector("#auth-title");
const formEl = document.querySelector("#auth-form");
const emailEl = document.querySelector("#input-email");
const passwordEl = document.querySelector("#input-password");
const errorEl = document.querySelector("#auth-error");
const submitEl = document.querySelector("#btn-auth-submit");
const switchEl = document.querySelector("#link-switch");

// Adaptively modify auth.html to suit which forms, for space saving!
titleEl.textContent = isRegister ? "Register" : "Login";
submitEl.textContent = isRegister ? "Create Account" : "Login";
switchEl.textContent = isRegister
    ? "Already have an account? Login"
    : "No account yet? Register";
switchEl.href = isRegister ? "./auth.html?mode=login" : "./auth.html?mode=register";
passwordEl.autocomplete = isRegister ? "new-password" : "current-password";

// On Submit (Register or Login)
formEl.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.classList.add("d-none");
    submitEl.disabled = true;

    const email = emailEl.value.trim();
    const password = passwordEl.value;

    try {
        if (isRegister) {
            await Register(email, password);
        }
        // New accounts are logged in straight away
        await Login(email, password);
        window.location.href = "./index.html";
    } catch (error) {
        errorEl.textContent = error.message;
        errorEl.classList.remove("d-none");
        submitEl.disabled = false;
    }
});
