"use strict";

const whatsappNumber = "5514999551272";
const draftKey = "vino-pa-validacao-reservas-v1";
const form = document.querySelector("#validation");
const fields = Array.from(form.querySelectorAll("textarea"));
const count = document.querySelector("#count");
const progress = document.querySelector("#progress");
const feedback = document.querySelector("#feedback");

function readDraft() {
  try {
    const values = JSON.parse(localStorage.getItem(draftKey));
    return Array.isArray(values) ? values : [];
  } catch {
    return [];
  }
}

function saveDraft() {
  try {
    localStorage.setItem(draftKey, JSON.stringify(fields.map(field => field.value)));
  } catch {
    // The form can still send responses if the browser blocks local storage.
  }
}

function updateProgress() {
  let answered = 0;
  fields.forEach((field, index) => {
    const filled = Boolean(field.value.trim());
    document.querySelector("#answer" + index).hidden = !filled;
    answered += Number(filled);
  });
  count.textContent = answered + " de " + fields.length + " tópicos respondidos";
  progress.value = answered;
  return answered;
}

const draft = readDraft();
fields.forEach((field, index) => {
  if (typeof draft[index] === "string") {
    field.value = draft[index].slice(0, field.maxLength);
  }
});
updateProgress();

form.addEventListener("input", () => {
  updateProgress();
  saveDraft();
  feedback.textContent = "";
});

function buildWhatsAppURL() {
  const parts = ["*Vino Pouso Alegre | Validação das reservas*"];
  fields.forEach((field, index) => {
    parts.push("*" + (index + 1) + ". " + field.name + "*\n" + (field.value.trim() || "A confirmar"));
  });
  return "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(parts.join("\n\n"));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!updateProgress()) {
    feedback.textContent = "Preencha pelo menos um tópico para abrir o WhatsApp.";
    fields[0].focus();
    return;
  }
  saveDraft();
  window.location.assign(buildWhatsAppURL());
});

