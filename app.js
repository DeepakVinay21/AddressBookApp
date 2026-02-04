// Simple in-memory contact store
const contacts = [
  {
    id: "1",
    firstName: "John",
    lastName: "Doe",
    primaryPhone: "+1 555 123 4567",
    secondaryPhone: "+1 555 987 6543",
    email: "john.doe@example.com",
    company: "Acme Corp",
    notes: "Met at the tech conference.",
    isFavourite: true,
    isBlocked: false,
    photo: null,
    banner: null,
  },
  {
    id: "2",
    firstName: "Priya",
    lastName: "Sharma",
    primaryPhone: "+91 98765 43210",
    secondaryPhone: "",
    email: "priya.sharma@example.com",
    company: "Innova Labs",
    notes: "Product manager for mobile apps.",
    isFavourite: false,
    isBlocked: false,
    photo: null,
    banner: null,
  },
  {
    id: "3",
    firstName: "Spam",
    lastName: "Caller",
    primaryPhone: "+1 555 000 0000",
    secondaryPhone: "",
    email: "",
    company: "",
    notes: "Telemarketing calls. Keep blocked.",
    isFavourite: false,
    isBlocked: true,
    photo: null,
    banner: null,
  },
];

let selectedId = null;

let currentFilter = "all"; // "all" | "favourites" | "blocked"
let isCreatingNew = false;
let tempPhoto = null;
let tempBanner = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function init() {
  bindEvents();
  render();
}

function bindEvents() {
  $("#searchInput").addEventListener("input", () => renderContactList());

  $$("#contactList"); // referenced in render

  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentFilter = tab.dataset.filter;
      renderContactList();
    });
  });

  $("#addContactBtn").addEventListener("click", handleNewContact);

  $("#closeDetailsBtn").addEventListener("click", closeDetailsSheet);
  $("#sheetBackdrop").addEventListener("click", closeDetailsSheet);

  $("#editContactBtn").addEventListener("click", () => {
    if (!selectedId) return;
    enterEditMode();
  });

  // Quick favourite / block toggles visible in read-only view
  $("#favToggleBtn").addEventListener("click", () => {
    const contact = getSelectedContact();
    if (!contact) return;
    contact.isFavourite = !contact.isFavourite;
    render();
  });

  $("#blockToggleBtn").addEventListener("click", () => {
    const contact = getSelectedContact();
    if (!contact) return;
    contact.isBlocked = !contact.isBlocked;
    render();
  });

  $("#cancelEditBtn").addEventListener("click", () => {
    exitEditMode(false);
  });

  $("#editForm").addEventListener("submit", (e) => {
    e.preventDefault();
    exitEditMode(true);
  });

  $("#editPhoto").addEventListener("change", handlePhotoChange);
  $("#editBanner").addEventListener("change", handleBannerChange);

  $$(".action-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      handleContactAction(action);
    });
  });
}

function handleNewContact() {
  const id = Date.now().toString();
  contacts.push({
    id,
    firstName: "",
    lastName: "",
    primaryPhone: "",
    secondaryPhone: "",
    email: "",
    company: "",
    notes: "",
    isFavourite: false,
    isBlocked: false,
    photo: null,
    banner: null,
  });
  selectedId = id;
  isCreatingNew = true;
  renderContactList();
  renderDetails();
  enterEditMode();
  openDetailsSheet();
}

function handleContactAction(action) {
  const contact = getSelectedContact();
  if (!contact) return;
  const labelMap = {
    call: "Calling",
    message: "Messaging",
    video: "Starting video call with",
    voicemail: "Recording voicemail for",
  };
  const label = labelMap[action] || "Action for";
  alert(`${label} ${getFullName(contact)} (${contact.primaryPhone || "no number"})`);
}

function handlePhotoChange(event) {
  const file = event.target.files[0];
  if (!file || !selectedId) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    tempPhoto = e.target.result;
    renderDetails();
  };
  reader.readAsDataURL(file);
}

function handleBannerChange(event) {
  const file = event.target.files[0];
  if (!file || !selectedId) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    tempBanner = e.target.result;
    renderDetails();
  };
  reader.readAsDataURL(file);
}

function getSelectedContact() {
  return contacts.find((c) => c.id === selectedId) || null;
}

function getFilteredContacts() {
  const term = $("#searchInput").value.trim().toLowerCase();
  return contacts.filter((c) => {
    if (currentFilter === "favourites" && !c.isFavourite) return false;
    if (currentFilter === "blocked" && !c.isBlocked) return false;

    if (!term) return true;
    const haystack = [
      c.firstName,
      c.lastName,
      c.primaryPhone,
      c.secondaryPhone,
      c.email,
      c.company,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(term);
  });
}

function render() {
  renderContactList();
  renderDetails();
}

function renderContactList() {
  const list = $("#contactList");
  list.innerHTML = "";

  const filtered = getFilteredContacts();

  if (!filtered.length) {
    $("#emptyState").classList.remove("hidden");
    return;
  }
  $("#emptyState").classList.add("hidden");

  filtered.forEach((contact) => {
    const li = document.createElement("li");
    li.className = "contact-item";
    if (contact.id === selectedId) {
      li.classList.add("active");
    }

    const avatar = document.createElement("div");
    avatar.className = "contact-avatar-small";
    if (contact.photo) {
      const img = document.createElement("img");
      img.src = contact.photo;
      img.alt = getFullName(contact);
      avatar.appendChild(img);
    } else {
      avatar.textContent = getInitials(contact);
    }

    const main = document.createElement("div");
    main.className = "contact-main";

    const nameEl = document.createElement("div");
    nameEl.className = "contact-name";
    nameEl.textContent = getFullName(contact);

    const metaEl = document.createElement("div");
    metaEl.className = "contact-meta";
    metaEl.textContent = contact.primaryPhone || contact.email || "No primary info";

    main.appendChild(nameEl);
    main.appendChild(metaEl);

    const flags = document.createElement("div");
    flags.className = "contact-flags";
    if (contact.isFavourite) {
      const span = document.createElement("span");
      span.className = "flag fav";
      span.textContent = "★";
      flags.appendChild(span);
    }
    if (contact.isBlocked) {
      const span = document.createElement("span");
      span.className = "flag blocked";
      span.textContent = "Blocked";
      flags.appendChild(span);
    }

    li.appendChild(avatar);
    li.appendChild(main);
    li.appendChild(flags);

    li.addEventListener("click", () => {
      selectedId = contact.id;
      isCreatingNew = false;
      renderDetails();
      renderContactList();
      openDetailsSheet();
    });

    list.appendChild(li);
  });
}

function renderDetails() {
  const contact = getSelectedContact();
  if (!contact) {
    closeDetailsSheet();
    return;
  }

  $("#sheetTitle").textContent = "Contact details";

  const banner = $("#detailBanner");
  if (tempBanner) {
    banner.style.backgroundImage = `url(${tempBanner})`;
  } else if (contact.banner) {
    banner.style.backgroundImage = `url(${contact.banner})`;
  } else {
    banner.style.backgroundImage = "";
  }

  const avatar = $("#contactAvatar");
  avatar.innerHTML = "";
  if (tempPhoto) {
    const img = document.createElement("img");
    img.src = tempPhoto;
    img.alt = getFullName(contact);
    avatar.appendChild(img);
  } else if (contact.photo) {
    const img = document.createElement("img");
    img.src = contact.photo;
    img.alt = getFullName(contact);
    avatar.appendChild(img);
  } else {
    avatar.textContent = getInitials(contact);
  }

  $("#detailName").textContent = getFullName(contact);
  $("#detailCompany").textContent = contact.company || "No company";

  setTextOrEmpty($("#detailPhone"), contact.primaryPhone);
  setTextOrEmpty($("#detailPhone2"), contact.secondaryPhone);
  setTextOrEmpty($("#detailEmail"), contact.email);
  setTextOrEmpty($("#detailCompanyFull"), contact.company);
  setTextOrEmpty($("#detailNotes"), contact.notes);

  toggleChip("#favChip", contact.isFavourite);
  toggleChip("#blockedChip", contact.isBlocked);

  updateHeaderToggleButtons(contact);

  // When details are rendered, ensure we are in read-only view
  $("#readView").classList.remove("hidden");
  $("#editView").classList.add("hidden");
}

function enterEditMode() {
  const contact = getSelectedContact();
  if (!contact) return;

  tempPhoto = null;
  tempBanner = null;
  $("#sheetTitle").textContent = isCreatingNew ? "New contact" : "Edit contact";
  $("#editFirstName").value = contact.firstName || "";
  $("#editLastName").value = contact.lastName || "";
  $("#editCompany").value = contact.company || "";
  $("#editPhone").value = contact.primaryPhone || "";
  $("#editPhone2").value = contact.secondaryPhone || "";
  $("#editEmail").value = contact.email || "";
  $("#editNotes").value = contact.notes || "";
  $("#editPhoto").value = "";
  $("#editBanner").value = "";
  $("#readView").classList.add("hidden");
  $("#editView").classList.remove("hidden");
}

function exitEditMode(saveChanges) {
  const contact = getSelectedContact();
  if (!contact) return;

  if (saveChanges) {
    contact.firstName = $("#editFirstName").value.trim();
    contact.lastName = $("#editLastName").value.trim();
    contact.company = $("#editCompany").value.trim();
    contact.primaryPhone = $("#editPhone").value.trim();
    contact.secondaryPhone = $("#editPhone2").value.trim();
    contact.email = $("#editEmail").value.trim();
    contact.notes = $("#editNotes").value.trim();
    if (tempPhoto) contact.photo = tempPhoto;
    if (tempBanner) contact.banner = tempBanner;
    isCreatingNew = false;
  } else if (isCreatingNew) {
    // Cancel new contact: remove the draft contact
    const index = contacts.findIndex((c) => c.id === contact.id);
    if (index !== -1) {
      contacts.splice(index, 1);
    }
    selectedId = null;
    isCreatingNew = false;
  }

  $("#readView").classList.remove("hidden");
  $("#editView").classList.add("hidden");
  tempPhoto = null;
  tempBanner = null;
  render();
  if (!saveChanges && !selectedId) {
    closeDetailsSheet();
  }
}

function setTextOrEmpty(el, value) {
  const text = (value || "").trim();
  if (!text) {
    el.textContent = "Not provided";
    el.classList.add("empty");
  } else {
    el.textContent = text;
    el.classList.remove("empty");
  }
}

function toggleChip(selector, visible) {
  const el = $(selector);
  if (visible) {
    el.classList.remove("hidden");
  } else {
    el.classList.add("hidden");
  }
}

function updateHeaderToggleButtons(contact) {
  const favBtn = $("#favToggleBtn");
  const blockBtn = $("#blockToggleBtn");
  if (!favBtn || !blockBtn) return;

  if (contact.isFavourite) {
    favBtn.textContent = "Remove from favourites";
    favBtn.classList.add("active");
  } else {
    favBtn.textContent = "Add to favourites";
    favBtn.classList.remove("active");
  }

  if (contact.isBlocked) {
    blockBtn.textContent = "Unblock contact";
    blockBtn.classList.add("active");
  } else {
    blockBtn.textContent = "Block contact";
    blockBtn.classList.remove("active");
  }
}

function getFullName(contact) {
  const first = (contact.firstName || "").trim();
  const last = (contact.lastName || "").trim();
  const full = `${first} ${last}`.trim();
  return full || "Unnamed";
}

function getInitials(contact) {
  const first = (contact.firstName || "").trim();
  const last = (contact.lastName || "").trim();
  if (first && last) {
    return (first.charAt(0) + last.charAt(0)).toUpperCase();
  }
  const single = first || last;
  if (single) return single.charAt(0).toUpperCase();
  return "?";
}

function openDetailsSheet() {
  $("#sheetBackdrop").classList.remove("hidden");
  $("#detailsSheet").classList.remove("hidden");
  $("#detailsSheet").setAttribute("aria-hidden", "false");
}

function closeDetailsSheet() {
  $("#sheetBackdrop").classList.add("hidden");
  $("#detailsSheet").classList.add("hidden");
  $("#detailsSheet").setAttribute("aria-hidden", "true");
}

window.addEventListener("DOMContentLoaded", init);

