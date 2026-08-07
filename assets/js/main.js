(() => {
  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const formatINR = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Math.round(value));

  const calculateEMI = (principal, annualRate, months) => {
    if (months <= 0) return { emi: 0, totalInterest: 0, totalPayable: principal };
    const monthlyRate = annualRate / 12 / 100;
    if (monthlyRate === 0) {
      const emi = principal / months;
      return { emi, totalInterest: 0, totalPayable: principal };
    }
    const factor = Math.pow(1 + monthlyRate, months);
    const emi = (principal * monthlyRate * factor) / (factor - 1);
    const totalPayable = emi * months;
    const totalInterest = totalPayable - principal;
    return { emi, totalInterest, totalPayable };
  };

  const buildSchedule = (principal, annualRate, months, emi, rows = 12) => {
    const monthlyRate = annualRate / 12 / 100;
    let balance = principal;
    const schedule = [];
    const limit = Math.min(rows, months);

    for (let month = 1; month <= limit; month += 1) {
      const interest = balance * monthlyRate;
      let principalPart = emi - interest;
      if (month === months) principalPart = balance;
      balance = Math.max(0, balance - principalPart);
      schedule.push({
        month,
        emi,
        principalPart,
        interest,
        balance,
      });
    }
    return schedule;
  };

  const initCalculator = () => {
    const form = document.getElementById("emiForm");
    if (!form) return;

    const amountInput = document.getElementById("loanAmount");
    const rateInput = document.getElementById("interestRate");
    const tenureInput = document.getElementById("tenureMonths");
    const amountDisplay = document.getElementById("loanAmountDisplay");
    const rateDisplay = document.getElementById("interestRateDisplay");
    const tenureDisplay = document.getElementById("tenureDisplay");
    const emiValue = document.getElementById("emiValue");
    const principalValue = document.getElementById("principalValue");
    const interestValue = document.getElementById("interestValue");
    const totalValue = document.getElementById("totalValue");
    const interestShare = document.getElementById("interestShare");
    const barPrincipal = document.getElementById("barPrincipal");
    const barInterest = document.getElementById("barInterest");
    const scheduleBody = document.getElementById("scheduleBody");
    const applyWithPlan = document.getElementById("applyWithPlan");

    const params = new URLSearchParams(window.location.search);
    const purposeParam = params.get("purpose");
    if (purposeParam) {
      const match = form.querySelector(`input[name="purpose"][value="${purposeParam}"]`);
      if (match) match.checked = true;
    }

    const update = () => {
      const principal = Number(amountInput.value);
      const rate = Number(rateInput.value);
      const months = Number(tenureInput.value);
      const { emi, totalInterest, totalPayable } = calculateEMI(principal, rate, months);
      const share = totalPayable > 0 ? (totalInterest / totalPayable) * 100 : 0;

      amountDisplay.textContent = formatINR(principal);
      rateDisplay.textContent = `${rate.toFixed(1)}%`;
      tenureDisplay.textContent = `${months} month${months === 1 ? "" : "s"}`;

      emiValue.classList.add("is-updating");
      emiValue.textContent = formatINR(emi);
      window.setTimeout(() => emiValue.classList.remove("is-updating"), 220);

      principalValue.textContent = formatINR(principal);
      interestValue.textContent = formatINR(totalInterest);
      totalValue.textContent = formatINR(totalPayable);
      interestShare.textContent = `${Math.round(share)}%`;

      const principalPct = Math.max(0, 100 - share);
      barPrincipal.style.width = `${principalPct}%`;
      barInterest.style.width = `${share}%`;

      if (scheduleBody) {
        const rows = buildSchedule(principal, rate, months, emi, 12);
        scheduleBody.innerHTML = rows
          .map(
            (row) => `
            <tr>
              <td>${row.month}</td>
              <td>${formatINR(row.emi)}</td>
              <td>${formatINR(row.principalPart)}</td>
              <td>${formatINR(row.interest)}</td>
              <td>${formatINR(row.balance)}</td>
            </tr>`
          )
          .join("");
      }

      if (applyWithPlan) {
        const purpose = form.querySelector('input[name="purpose"]:checked')?.value || "working-capital";
        const query = new URLSearchParams({
          amount: String(principal),
          tenure: String(months),
          purpose,
        });
        applyWithPlan.href = `apply.html?${query.toString()}`;
      }
    };

    [amountInput, rateInput, tenureInput].forEach((input) => {
      input.addEventListener("input", update);
    });
    form.querySelectorAll('input[name="purpose"]').forEach((input) => {
      input.addEventListener("change", update);
    });

    update();
  };

  const initApplyForm = () => {
    const form = document.getElementById("applyForm");
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const amount = params.get("amount");
    const tenure = params.get("tenure");
    const purpose = params.get("purpose");

    const amountField = document.getElementById("requestedAmount");
    const tenureField = document.getElementById("tenurePref");
    const purposeField = document.getElementById("loanPurpose");

    if (amount && amountField) amountField.value = amount;
    if (tenure && tenureField) tenureField.value = tenure;
    if (purpose && purposeField) purposeField.value = purpose;

    const success = document.getElementById("applySuccess");
    const formError = document.getElementById("formError");

    const showError = (message) => {
      if (!formError) return;
      formError.textContent = message;
      formError.hidden = false;
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (formError) formError.hidden = true;

      const fullName = document.getElementById("fullName")?.value.trim();
      const businessName = document.getElementById("businessName")?.value.trim();
      const email = document.getElementById("email")?.value.trim();
      const phone = document.getElementById("phone")?.value.trim();
      const purposeValue = purposeField?.value;
      const requested = amountField?.value;
      const tenureValue = tenureField?.value;

      if (!fullName || !businessName || !email || !phone || !purposeValue || !requested || !tenureValue) {
        showError("Please complete all required fields before submitting.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError("Enter a valid email address.");
        return;
      }

      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      form.reset();
      if (amount && amountField) amountField.value = amount;
      if (tenure && tenureField) tenureField.value = tenure;
      if (purpose && purposeField) purposeField.value = purpose;
    });
  };

  initCalculator();
  initApplyForm();
})();
