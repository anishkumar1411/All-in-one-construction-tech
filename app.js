const initialState = {
  contractors: [],
  owners: [],
  jobs: [],
  reviews: [],
  activeTripId: null,
  trackingTimer: null
};

const expansionEquipment = [
  "Excavators",
  "JCBs",
  "Cranes",
  "Loaders",
  "Concrete mixers",
  "Rollers",
  "Water tankers",
  "Tippers",
  "Trailers"
];

const siteTypes = [
  "Mineral site",
  "Coal site",
  "Government construction site"
];

let state = loadState();

const elements = {
  contractorForm: document.querySelector("#contractorForm"),
  ownerForm: document.querySelector("#ownerForm"),
  jobForm: document.querySelector("#jobForm"),
  reviewForm: document.querySelector("#reviewForm"),
  contractorList: document.querySelector("#contractorList"),
  ownerList: document.querySelector("#ownerList"),
  jobContractor: document.querySelector("#jobContractor"),
  jobList: document.querySelector("#jobList"),
  tripList: document.querySelector("#tripList"),
  paymentList: document.querySelector("#paymentList"),
  reviewJob: document.querySelector("#reviewJob"),
  reviewList: document.querySelector("#reviewList"),
  expansionList: document.querySelector("#expansionList"),
  verificationList: document.querySelector("#verificationList"),
  adminJobList: document.querySelector("#adminJobList"),
  truckMarker: document.querySelector("#truckMarker"),
  locationText: document.querySelector("#locationText"),
  startTrackingBtn: document.querySelector("#startTrackingBtn"),
  completeTripBtn: document.querySelector("#completeTripBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  statContractors: document.querySelector("#statContractors"),
  statOwners: document.querySelector("#statOwners"),
  statJobs: document.querySelector("#statJobs"),
  statRevenue: document.querySelector("#statRevenue")
};

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((button) => button.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((panel) => panel.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(`#${tab.dataset.tab}`).classList.add("active");
  });
});

elements.contractorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = formData(event.target);
  state.contractors.push({
    id: crypto.randomUUID(),
    name: data.name,
    phone: data.phone,
    city: data.city,
    createdAt: new Date().toISOString()
  });
  event.target.reset();
  saveAndRender();
});

elements.ownerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = formData(event.target);
  state.owners.push({
    id: crypto.randomUUID(),
    name: data.name,
    phone: data.phone,
    vehicle: data.vehicle.toUpperCase(),
    verified: false,
    createdAt: new Date().toISOString()
  });
  event.target.reset();
  saveAndRender();
});

elements.jobForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = formData(event.target);
  const contractor = state.contractors.find((item) => item.id === data.contractorId);

  state.jobs.push({
    id: crypto.randomUUID(),
    contractorId: data.contractorId,
    contractorName: contractor?.name || "Unknown contractor",
    ownerId: null,
    pickup: data.pickup,
    drop: data.drop,
    material: data.material,
    siteType: data.siteType,
    price: Number(data.price),
    status: "Open",
    paid: false,
    progress: 0,
    createdAt: new Date().toISOString()
  });

  event.target.reset();
  saveAndRender();
});

elements.reviewForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = formData(event.target);
  const job = state.jobs.find((item) => item.id === data.jobId);

  state.reviews.push({
    id: crypto.randomUUID(),
    jobId: data.jobId,
    title: `${job.pickup} to ${job.drop}`,
    rating: Number(data.rating),
    comment: data.comment,
    createdAt: new Date().toISOString()
  });

  event.target.reset();
  saveAndRender();
});

elements.startTrackingBtn.addEventListener("click", () => {
  const activeJob = state.jobs.find((job) => job.status === "Accepted" || job.status === "In transit");
  if (!activeJob) {
    alert("Accept a job first.");
    return;
  }

  activeJob.status = "In transit";
  state.activeTripId = activeJob.id;
  clearInterval(state.trackingTimer);
  state.trackingTimer = setInterval(moveTruck, 1000);
  saveAndRender();
});

elements.completeTripBtn.addEventListener("click", () => {
  const job = state.jobs.find((item) => item.id === state.activeTripId);
  if (!job) {
    alert("Start tracking a trip first.");
    return;
  }

  job.status = "Completed";
  job.progress = 100;
  state.activeTripId = null;
  clearInterval(state.trackingTimer);
  saveAndRender();
});

elements.resetBtn.addEventListener("click", () => {
  clearInterval(state.trackingTimer);
  state = structuredClone(initialState);
  saveAndRender();
});

function loadState() {
  const saved = localStorage.getItem("dumperJobsMvp");
  if (!saved) {
    return structuredClone(initialState);
  }

  return {
    ...structuredClone(initialState),
    ...JSON.parse(saved),
    trackingTimer: null
  };
}

function saveState() {
  const cleanState = {
    contractors: state.contractors,
    owners: state.owners,
    jobs: state.jobs,
    reviews: state.reviews,
    activeTripId: state.activeTripId
  };
  localStorage.setItem("dumperJobsMvp", JSON.stringify(cleanState));
}

function saveAndRender() {
  saveState();
  render();
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function render() {
  renderRegistrations();
  renderJobs();
  renderTrips();
  renderPayments();
  renderReviews();
  renderExpansion();
  renderAdmin();
}

function renderRegistrations() {
  elements.contractorList.innerHTML = state.contractors.length
    ? state.contractors.map((item) => `
      <div class="item">
        <strong>${escapeHtml(item.name)}</strong>
        <p class="meta">${escapeHtml(item.phone)} | ${escapeHtml(item.city)}</p>
      </div>
    `).join("")
    : emptyText("No contractors registered.");

  elements.ownerList.innerHTML = state.owners.length
    ? state.owners.map((item) => `
      <div class="item">
        <strong>${escapeHtml(item.name)}</strong>
        <p class="meta">${escapeHtml(item.phone)} | ${escapeHtml(item.vehicle)}</p>
        <span class="badge">${item.verified ? "Verified" : "Pending verification"}</span>
      </div>
    `).join("")
    : emptyText("No dumper owners registered.");

  elements.jobContractor.innerHTML = state.contractors.length
    ? state.contractors.map((item) => `<option value="${item.id}">${escapeHtml(item.name)}</option>`).join("")
    : `<option value="">Register contractor first</option>`;
}

function renderJobs() {
  elements.jobList.innerHTML = state.jobs.length
    ? state.jobs.map((job) => {
      const verifiedOwners = state.owners.filter((owner) => owner.verified);
      const siteType = getSiteType(job);
      return `
        <div class="item">
          <strong>${escapeHtml(job.pickup)} to ${escapeHtml(job.drop)}</strong>
          <p class="meta">${escapeHtml(siteType)} | ${escapeHtml(job.material)} | Rs ${job.price} | ${escapeHtml(job.contractorName)}</p>
          <span class="badge">${job.status}</span>
          ${job.status === "Open" ? `
            <div class="actions">
              ${verifiedOwners.map((owner) => `
                <button type="button" onclick="acceptJob('${job.id}', '${owner.id}')">Accept as ${escapeHtml(owner.name)}</button>
              `).join("")}
              <button class="danger" type="button" onclick="rejectJob('${job.id}')">Reject job</button>
            </div>
          ` : ""}
        </div>
      `;
    }).join("")
    : emptyText("No jobs posted.");
}

function renderTrips() {
  elements.tripList.innerHTML = state.jobs.length
    ? state.jobs.map((job) => `
      <div class="item">
        <strong>${escapeHtml(job.pickup)} to ${escapeHtml(job.drop)}</strong>
        <p class="meta">${escapeHtml(getSiteType(job))} | ${escapeHtml(job.status)} | ${job.progress}% complete</p>
      </div>
    `).join("")
    : emptyText("No trips available.");

  const activeJob = state.jobs.find((job) => job.id === state.activeTripId);
  const progress = activeJob?.progress || 0;
  elements.truckMarker.style.left = `${10 + progress * 0.72}%`;
  elements.locationText.textContent = activeJob
    ? `${getSiteType(activeJob)} | ${activeJob.pickup} to ${activeJob.drop}: ${progress}% complete`
    : "No active trip yet.";
}

function renderPayments() {
  const completedJobs = state.jobs.filter((job) => job.status === "Completed");
  elements.paymentList.innerHTML = completedJobs.length
    ? completedJobs.map((job) => `
      <div class="item">
        <strong>${escapeHtml(job.pickup)} to ${escapeHtml(job.drop)}</strong>
        <p class="meta">${escapeHtml(getSiteType(job))} | Amount: Rs ${job.price} | Payment: ${job.paid ? "Paid" : "Pending"}</p>
        ${job.paid ? `<span class="badge">Payment received</span>` : `<button type="button" onclick="payJob('${job.id}')">Pay online</button>`}
      </div>
    `).join("")
    : emptyText("Complete a trip to enable payment.");
}

function renderReviews() {
  const reviewableJobs = state.jobs.filter((job) => job.status === "Completed" && job.paid);
  elements.reviewJob.innerHTML = reviewableJobs.length
    ? reviewableJobs.map((job) => `<option value="${job.id}">${escapeHtml(getSiteType(job))}: ${escapeHtml(job.pickup)} to ${escapeHtml(job.drop)}</option>`).join("")
    : `<option value="">Pay for a completed job first</option>`;

  elements.reviewList.innerHTML = state.reviews.length
    ? state.reviews.map((review) => `
      <div class="item">
        <strong>${review.rating}/5 ${escapeHtml(review.title)}</strong>
        <p class="meta">${escapeHtml(review.comment)}</p>
      </div>
    `).join("")
    : emptyText("No ratings yet.");
}

function renderAdmin() {
  elements.statContractors.textContent = state.contractors.length;
  elements.statOwners.textContent = state.owners.length;
  elements.statJobs.textContent = state.jobs.length;
  elements.statRevenue.textContent = `Rs ${state.jobs.filter((job) => job.paid).reduce((sum, job) => sum + job.price, 0)}`;

  elements.verificationList.innerHTML = state.owners.length
    ? state.owners.map((owner) => `
      <div class="item">
        <strong>${escapeHtml(owner.vehicle)}</strong>
        <p class="meta">${escapeHtml(owner.name)} | ${escapeHtml(owner.phone)}</p>
        ${owner.verified
          ? `<span class="badge">Verified</span>`
          : `<button type="button" onclick="verifyVehicle('${owner.id}')">Verify vehicle</button>`}
      </div>
    `).join("")
    : emptyText("No vehicles waiting.");

  elements.adminJobList.innerHTML = state.jobs.length
    ? state.jobs.map((job) => `
      <div class="item">
        <strong>${escapeHtml(job.pickup)} to ${escapeHtml(job.drop)}</strong>
        <p class="meta">${escapeHtml(getSiteType(job))} | Status: ${job.status} | Payment: ${job.paid ? "Paid" : "Pending"}</p>
      </div>
    `).join("")
    : emptyText("No jobs to monitor.");
}

function renderExpansion() {
  elements.expansionList.innerHTML = expansionEquipment.map((name) => `
    <div class="equipment-card">
      <strong>${escapeHtml(name)}</strong>
      <span>After dumper traction</span>
    </div>
  `).join("");
}

function getSiteType(job) {
  return siteTypes.includes(job.siteType) ? job.siteType : "Government construction site";
}

function acceptJob(jobId, ownerId) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job) return;
  job.ownerId = ownerId;
  job.status = "Accepted";
  saveAndRender();
}

function rejectJob(jobId) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job) return;
  job.status = "Rejected";
  saveAndRender();
}

function verifyVehicle(ownerId) {
  const owner = state.owners.find((item) => item.id === ownerId);
  if (!owner) return;
  owner.verified = true;
  saveAndRender();
}

function payJob(jobId) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job) return;
  job.paid = true;
  saveAndRender();
}

function moveTruck() {
  const job = state.jobs.find((item) => item.id === state.activeTripId);
  if (!job) return;
  job.progress = Math.min(job.progress + 10, 100);
  if (job.progress >= 100) {
    job.status = "Completed";
    state.activeTripId = null;
    clearInterval(state.trackingTimer);
  }
  saveAndRender();
}

function emptyText(text) {
  return `<p class="meta">${text}</p>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

render();
