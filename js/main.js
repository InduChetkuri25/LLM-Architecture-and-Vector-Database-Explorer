const menu = document.querySelector(".menu-button");
menu.addEventListener("click", () => {
  const isOpen = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!isOpen));
});

const dataPrefix = "llm-explorer:";
const saveStatus = document.querySelector("#save-status");

function readValue(key) {
  try {
    return localStorage.getItem(dataPrefix + key);
  } catch {
    return null;
  }
}

function saveValue(key, value) {
  try {
    localStorage.setItem(dataPrefix + key, value);
    if (saveStatus) saveStatus.textContent = "Saved on this device.";
  } catch {
    if (saveStatus) saveStatus.textContent = "Browser storage is unavailable. Print your notes to keep a copy.";
  }
}

document.querySelectorAll("[data-save]").forEach((field) => {
  const key = field.dataset.save;
  const value = readValue(key);
  if (field.type === "radio") {
    field.checked = field.value === value;
    field.addEventListener("change", () => {
      if (field.checked) saveValue(key, field.value);
    });
    return;
  }
  if (value !== null) field.value = value;
  const printCopy = field.nextElementSibling;
  const syncPrintCopy = () => {
    printCopy.textContent = field.value || " ";
  };
  syncPrintCopy();
  field.addEventListener("input", () => {
    saveValue(key, field.value);
    syncPrintCopy();
  });
});

const summary = document.querySelector("#assessment-summary");
if (summary) {
  const topics = [["ai", "AI"], ["ml", "ML"], ["dl", "Deep learning"], ["llm", "LLMs"]];
  const ratings = topics.flatMap(([id, label]) => {
    const value = readValue("rating-" + id);
    return ["A", "B", "C"].includes(value) ? [label + " " + value] : [];
  });
  summary.textContent = ratings.length ? "Recorded ratings · " + ratings.join(" · ") : "No self-assessment ratings recorded on this device.";
}

document.querySelector("#print-notes")?.addEventListener("click", () => window.print());

if ("serviceWorker" in navigator && location.hostname !== "appassets.androidplatform.net") {
  navigator.serviceWorker.register("sw.js").catch((error) => console.warn("Offline setup failed:", error));
}

const installButton = document.querySelector("#install-app");
let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener("click", async () => {
  await installPrompt?.prompt();
  installPrompt = null;
  installButton.hidden = true;
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  installButton.hidden = true;
});
