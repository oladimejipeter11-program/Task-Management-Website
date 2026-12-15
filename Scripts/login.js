const form = document.querySelector(".login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const rememberCheckbox = document.querySelector(".remember");
const loginToggle = document.getElementById("loginTogglePassword");

emailInput.addEventListener("input", () => {
  emailInput.setCustomValidity("");
});

passwordInput.addEventListener("input", () => {
  passwordInput.setCustomValidity("");
});

loginToggle.addEventListener("click", () => {
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    loginToggle.textContent = "🙈";
  } else {
    passwordInput.type = "password";
    loginToggle.textContent = "👁️";
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const emailValue = emailInput.value.trim().toLowerCase();
  const passwordValue = passwordInput.value;

  const users = JSON.parse(localStorage.getItem("users")) || [];

  const foundUser = users.find(
    (user) => (user.email || "").trim().toLowerCase() === emailValue,
  );

  if (!foundUser) {
    emailInput.setCustomValidity(
      "No account found with this email, please sign Up first.",
    );
    emailInput.reportValidity();
    return;
  }
  emailInput.setCustomValidity("");

  if ((foundUser.password || "") !== passwordValue) {
    passwordInput.setCustomValidity("Wrong password. please try again.");
    passwordInput.reportValidity("");
    return;
  }
  passwordInput.setCustomValidity("");

  localStorage.setItem("currentUser", JSON.stringify(foundUser));

  if (rememberCheckbox && rememberCheckbox.checked) {
    localStorage.setItem("rememberedEmail", emailValue);
  } else {
    localStorage.removeItem("rememberedEmail");
  }

  localStorage.setItem("loggedInUser", JSON.stringify(foundUser));
  window.location.href = "welcome.html";
  form.reset();
});

const savedEmail = localStorage.getItem("rememberedEmail");
if (savedEmail) {
  emailInput.value = savedEmail;
  if (rememberCheckbox) rememberCheckbox.checked = true;
}
