(() => {
  const morphRoot = document.querySelector("[data-role-morph]");
  if (morphRoot) {
    const toggleBtn = morphRoot.querySelector("[data-role-toggle]");
    const doctorPanel = morphRoot.querySelector('[data-role-panel="doctor"]');
    const patientPanel = morphRoot.querySelector('[data-role-panel="patient"]');
    let patientMode = false;

    if (toggleBtn && doctorPanel && patientPanel) {
      toggleBtn.addEventListener("click", () => {
        patientMode = !patientMode;
        doctorPanel.classList.toggle("is-active", !patientMode);
        patientPanel.classList.toggle("is-active", patientMode);
        toggleBtn.setAttribute("aria-pressed", String(patientMode));
        toggleBtn.textContent = patientMode ? "Switch to doctor view" : "Switch to patient view";
      });
    }
  }

  const slider = document.querySelector("[data-timeline-year]");
  if (slider) {
    const yearLabel = document.querySelector("[data-timeline-current-year]");
    const yearInput = document.querySelector("[data-timeline-year-input]");
    const sliderWrap = slider.closest(".timeline-slider-wrap");
    const eventInput = document.querySelector("[data-timeline-event-input]");
    const pinBtn = document.querySelector("[data-timeline-pin]");
    const counter = document.querySelector("[data-timeline-counter]");
    const list = document.querySelector("[data-timeline-list]");
    const plusOne = document.querySelector("[data-timeline-plusone]");
    let count = 0;

    const syncYear = (nextValue) => {
      const raw = String(nextValue ?? slider.value);
      const parsed = Number.parseInt(raw, 10);
      const min = Number.parseInt(slider.min, 10);
      const max = Number.parseInt(slider.max, 10);
      const clamped = Number.isNaN(parsed) ? min : Math.max(min, Math.min(max, parsed));
      slider.value = String(clamped);
      if (yearInput) yearInput.value = String(clamped);
      if (yearLabel) yearLabel.textContent = String(clamped);
      if (sliderWrap) {
        const pct = ((clamped - min) / Math.max(1, max - min)) * 100;
        sliderWrap.style.setProperty("--timeline-label-left", `${pct}%`);
      }
    };
    slider.addEventListener("input", () => syncYear(slider.value));
    yearInput?.addEventListener("input", () => syncYear(yearInput.value));
    yearInput?.addEventListener("blur", () => syncYear(yearInput.value));
    syncYear();

    const pulse = () => {
      if (!plusOne) return;
      plusOne.classList.remove("is-live");
      requestAnimationFrame(() => plusOne.classList.add("is-live"));
      window.setTimeout(() => plusOne.classList.remove("is-live"), 500);
    };

    const addPin = () => {
      const text = (eventInput?.value || "").trim();
      if (!text || !list) return;
      const li = document.createElement("li");
      li.className = "timeline-pin-item";
      li.innerHTML = `<strong>${slider.value}</strong><span>${text}</span>`;
      list.prepend(li);
      count += 1;
      if (counter) counter.textContent = String(count);
      if (eventInput) eventInput.value = "";
      pulse();
    };

    pinBtn?.addEventListener("click", addPin);
    eventInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        addPin();
      }
    });
  }

  const connectBtn = document.querySelector("[data-care-team-connect]");
  if (connectBtn) {
    const status = document.querySelector("[data-care-team-status]");
    const specialtyInput = document.querySelector("[data-specialty-input]");
    connectBtn.addEventListener("click", () => {
      const specialty = (specialtyInput?.value || "General Practice").trim();
      if (status) {
        status.textContent = `Connected: ${specialty} network`;
        status.classList.add("is-connected");
      }
    });
  }
})();
