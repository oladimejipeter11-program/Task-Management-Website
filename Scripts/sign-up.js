const form = document.querySelector(".js-signup-form");

const inputName = document.querySelector("#fullname");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const confirmPassword = document.querySelector("#confirm-password");
const togglePassword = document.getElementById("togglePassword");
const toggleConfirm = document.getElementById("confirmTogglePassword");
const termsCheckbox = document.getElementById("terms");

const submitButton = document.querySelector(".signup-button");

passwordInput.addEventListener("input", () => {
  passwordInput.setCustomValidity("");
  confirmPassword.setCustomValidity("");
});

confirmPassword.addEventListener("input", () => {
  confirmPassword.setCustomValidity("");
});

inputName.addEventListener("input", () => {
  inputName.setCustomValidity("");
});

emailInput.addEventListener("input", () => {
  emailInput.setCustomValidity("");
});

termsCheckbox.addEventListener("input", () => {
  termsCheckbox.setCustomValidity("");
});

togglePassword.addEventListener("click", () => {
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    togglePassword.textContent = "🙈";
  } else {
    passwordInput.type = "password";
    togglePassword.textContent = "👁️";
  }
});

toggleConfirm.addEventListener("click", () => {
  if (confirmPassword.type === "password") {
    confirmPassword.type = "text";
    toggleConfirm.textContent = "🙈";
  } else {
    confirmPassword.type = "password";
    toggleConfirm.textContent = "👁️";
  }
});
passwordInput.addEventListener("input", () => {
  const passwordValue = passwordInput.value;

  const hasLetter = /[A-Za-z]/.test(passwordValue);
  const hasNumber = /[0-9]/.test(passwordValue);
  const isLongEnough = passwordValue.length >= 6;

  if (hasLetter && hasNumber && isLongEnough) {
    confirmPassword.disabled = false;
    passwordInput.setCustomValidity("");
  } else {
    confirmPassword.disabled = true;
    confirmPassword.value = "";
  }
});

confirmPassword.addEventListener("input", () => {
  const passwordValue = passwordInput.value;
  const confirmPasswordValue = confirmPassword.value;
  confirmPassword.setCustomValidity("");

  if (passwordValue !== "" && passwordValue === confirmPasswordValue) {
    termsCheckbox.disabled = false;
  } else {
    termsCheckbox.disabled = true;
    termsCheckbox.checked = false;
  }
});

termsCheckbox.addEventListener("change", () => {
  termsCheckbox.setCustomValidity("");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const nameValue = inputName.value.trim();
  const emailValue = emailInput.value.trim();
  const passwordValue = passwordInput.value;
  const confirmPasswordValue = confirmPassword.value;

  if (nameValue === "") {
    inputName.setCustomValidity("please enter your full name");
    inputName.reportValidity("");
    return;
  } else {
    inputName.setCustomValidity("");
  }

  const namePattern = /^[A-Za-z ]+$/;

  if (!namePattern.test(nameValue)) {
    inputName.setCustomValidity("Name should only contain letter, no numbers");
    inputName.reportValidity();
    return;
  }

  if (emailValue === "") {
    emailInput.setCustomValidity("please input your email");
    emailInput.reportValidity("");
    return;
  } else {
    emailInput.setCustomValidity("");
  }

  if (!emailInput.checkValidity()) {
    emailInput.setCustomValidity(
      "Please enter a valid email e.g. Bcoder@gmail.com",
    );
    emailInput.reportValidity();
    return;
  } else {
    emailInput.setCustomValidity("");
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(emailValue)) {
    emailInput.setCustomValidity(
      "Email must contain @ and . like Bcoder@gmail.com",
    );
    emailInput.reportValidity();
    return;
  } else {
    emailInput.setCustomValidity("");
  }

  if (passwordValue === "") {
    passwordInput.setCustomValidity("Please input your password");
    passwordInput.reportValidity();
    return;
  } else {
    passwordInput.setCustomValidity("");
  }

  if (passwordValue.length < 6) {
    passwordInput.setCustomValidity("password must be at least 6 characters");
    passwordInput.reportValidity();
    return;
  } else {
    passwordInput.setCustomValidity("");
  }

  const hasLetter = /[A-Za-z]/.test(passwordValue);
  const hasNumber = /[0-9]/.test(passwordValue);

  if (!hasLetter || !hasNumber) {
    passwordInput.setCustomValidity(
      "password must have at least 1 letter and 1 number",
    );
    passwordInput.reportValidity();
    return;
  } else {
    passwordInput.setCustomValidity("");
  }

  if (passwordValue !== confirmPasswordValue) {
    confirmPassword.setCustomValidity("password did not match");
    confirmPassword.reportValidity();
    return;
  }

  confirmPassword.setCustomValidity("");

  if (!termsCheckbox.checked) {
    termsCheckbox.setCustomValidity("Please accept the terms and conditions");
    termsCheckbox.reportValidity();
    return;
  }
  termsCheckbox.setCustomValidity("");

  let users = JSON.parse(localStorage.getItem("users")) || [];

  const alreadyExists = users.find(
    (user) => (user.email || "").toLowerCase() === emailValue.toLowerCase(),
  );

  if (alreadyExists) {
    emailInput.setCustomValidity(
      "This email is already used.please login with this email",
    );
    emailInput.reportValidity();

    const goToLogin = confirm(
      "This email is already use. Do you want to go to login?",
    );
    if (goToLogin) {
      window.location.href = "login.html";
    }
    return;
  }
  emailInput.setCustomValidity("");

  const newUser = {
    name: nameValue,
    email: emailValue,
    password: passwordValue,
  };

  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));
  alert("Account created successfully! please login.");
  window.location.href = "login.html";
  form.reset();
});
