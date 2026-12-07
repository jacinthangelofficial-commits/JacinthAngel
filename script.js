(() => {
  const config = window.JA_CONFIG || {};
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  menuButton?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "×" : "☰";
  });
  nav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    if (menuButton) menuButton.textContent = "☰";
  }));
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Google Sheets registration
  const form = document.getElementById("registration-form");
  const status = document.getElementById("form-status");
  const submit = document.getElementById("submit-button");
  const note = document.getElementById("form-config-note");
  const endpoint = config.GOOGLE_APPS_SCRIPT_URL || "";
  const configured = endpoint.startsWith("https://script.google.com/macros/s/") && endpoint.endsWith("/exec");
  if (note) note.textContent = configured
    ? "Your registration details will be saved to the JACINTH ANGEL student Google Sheet."
    : "Registration is ready; the administrator must paste the deployed Google Apps Script URL in config.js.";

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    status.textContent = "";
    status.className = "form-status";
    if (!configured) {
      status.textContent = "Registration storage is not connected yet. Please try again after the website administrator completes the Google Apps Script setup.";
      status.classList.add("error");
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    const payload = {
      full_name: String(data.full_name || "").trim(),
      email: String(data.email || "").trim(),
      whatsapp: String(data.whatsapp || "").trim(),
      course: String(data.course || "").trim(),
      occupation: String(data.occupation || "").trim(),
      learning_goals: String(data.learning_goals || "").trim(),
      fee: Number(config.COURSE_FEE || 1499),
      payment_status: "Pending"
    };
    submit.disabled = true;
    submit.textContent = "Submitting…";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow"
      });
      if (!response.ok) throw new Error("The registration service returned an error.");
      const result = await response.json();
      if (!result.success) throw new Error(result.message || "Could not save registration.");
      form.reset();
      status.textContent = "Registration saved successfully! Your payment is still pending. Please use the Pay Now button below to complete your ₹1,499 payment.";
      status.classList.add("success");
      document.getElementById("payment")?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (error) {
      console.error("Registration submission failed:", error);
      status.textContent = "We couldn't confirm your registration was saved. Please try again. If this continues, contact JACINTH ANGEL on WhatsApp.";
      status.classList.add("error");
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Submit Registration <span>↗</span>';
    }
  });

  // Payment button is visible on the page and opens the supplied Razorpay link.
  const payButton = document.getElementById("pay-button");
  const paymentNote = document.getElementById("payment-note");
  if (payButton) {
    payButton.addEventListener("click", () => {
      if (config.RAZORPAY_PAYMENT_LINK) {
        window.open(config.RAZORPAY_PAYMENT_LINK, "_blank", "noopener,noreferrer");
      } else if (paymentNote) {
        paymentNote.textContent = "The Razorpay payment link has not been configured yet.";
      }
    });
  }
  if (paymentNote && config.RAZORPAY_PAYMENT_LINK) {
    paymentNote.textContent = "Click Pay Now to pay ₹1,499 securely through Razorpay. Your registration remains Pending until payment is verified.";
  }
})();
