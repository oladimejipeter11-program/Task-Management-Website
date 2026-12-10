const form = document.querySelector(".js-signup-form");

const inputName = document.querySelector("#fullname");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const confirmPassword = document.querySelector("#confirm-password");
const conditions = document.querySelector("#terms");

const submitButton = document.querySelector(".signup-button");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const nameValue = inputName.value.trim();
  const emailValue = emailInput.value.trim();
  const passwordValue = passwordInput.value.trim();
  const confirmPasswordValue = confirmPassword.value.trim();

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
});
