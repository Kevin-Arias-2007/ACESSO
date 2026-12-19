// Configuración por defecto (puedes editar estos valores directamente aquí)
const DEFAULT_DATA = {
  nameLine1: "KEVIN ADRIAN A***",
  nameLine2: "R***",
  code: "202512908",
  bannerId: "N04713978",
  career: "ING. SISTEMAS DE INFORMACIÓN",
  campus: "Campus San Isidro",
  photo: "foto.jpg"
};

const STORAGE_KEY = "tiu_virtual_custom_data";

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

// Referencias del DOM
const elTime = document.getElementById("clock-time");
const elDate = document.getElementById("clock-date");
const elName1 = document.getElementById("display-name-line1");
const elName2 = document.getElementById("display-name-line2");
const elCode = document.getElementById("display-code");
const elBanner = document.getElementById("display-banner");
const elCareer = document.getElementById("display-career");
const elCampus = document.getElementById("display-campus");
const elPhoto = document.getElementById("student-photo");

// Modal de configuración
const modal = document.getElementById("config-modal");
const btnConfig = document.getElementById("btn-config");
const btnCloseModal = document.getElementById("btn-close-modal");
const btnReset = document.getElementById("btn-reset");
const form = document.getElementById("config-form");

const inputName1 = document.getElementById("input-name1");
const inputName2 = document.getElementById("input-name2");
const inputCode = document.getElementById("input-code");
const inputBanner = document.getElementById("input-banner");
const inputCareer = document.getElementById("input-career");
const inputCampus = document.getElementById("input-campus");
const inputPhoto = document.getElementById("input-photo");

let pendingPhotoDataUrl = null;

// Placeholder SVG si todavía no colocas foto.jpg en la carpeta
const FALLBACK_AVATAR =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 200">
      <rect width="160" height="200" fill="#eef0f6"/>
      <circle cx="80" cy="72" r="34" fill="#c7cddc"/>
      <path d="M22 195 C26 142 50 122 80 122 C110 122 134 142 138 195 Z" fill="#c7cddc"/>
    </svg>`
  );

elPhoto.addEventListener("error", () => {
  if (elPhoto.src !== FALLBACK_AVATAR) {
    elPhoto.src = FALLBACK_AVATAR;
  }
});

// Reloj y fecha en vivo
function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  elTime.textContent = `${hh}:${mm}:${ss}`;

  const dia = DIAS[now.getDay()];
  const numeroDia = String(now.getDate()).padStart(2, "0");
  const mes = MESES[now.getMonth()];
  const anio = now.getFullYear();
  elDate.textContent = `${dia}, ${numeroDia} ${mes} ${anio}`;
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_DATA, ...JSON.parse(saved) } : { ...DEFAULT_DATA };
  } catch {
    return { ...DEFAULT_DATA };
  }
}

function renderData(data) {
  elName1.textContent = data.nameLine1;
  elName2.textContent = data.nameLine2;
  elName2.style.display = data.nameLine2.trim() ? "block" : "none";
  elCode.textContent = data.code;
  elBanner.textContent = data.bannerId;
  elCareer.textContent = data.career;
  elCampus.textContent = data.campus;
  elPhoto.src = data.photo || DEFAULT_DATA.photo;
}

function openModal() {
  const current = loadData();
  inputName1.value = current.nameLine1;
  inputName2.value = current.nameLine2;
  inputCode.value = current.code;
  inputBanner.value = current.bannerId;
  inputCareer.value = current.career;
  inputCampus.value = current.campus;
  inputPhoto.value = "";
  pendingPhotoDataUrl = null;
  modal.hidden = false;
}

function closeModal() {
  modal.hidden = true;
}

btnConfig.addEventListener("click", openModal);
btnCloseModal.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

inputPhoto.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pendingPhotoDataUrl = reader.result;
  };
  reader.readAsDataURL(file);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const current = loadData();
  const updated = {
    nameLine1: inputName1.value.trim(),
    nameLine2: inputName2.value.trim(),
    code: inputCode.value.trim(),
    bannerId: inputBanner.value.trim(),
    career: inputCareer.value.trim(),
    campus: inputCampus.value.trim(),
    photo: pendingPhotoDataUrl || current.photo
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Si la foto pesa mucho para localStorage, se aplica en la sesión actual
  }

  renderData(updated);
  closeModal();
});

btnReset.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderData(DEFAULT_DATA);
  closeModal();
});

// Inicialización
renderData(loadData());
updateClock();
setInterval(updateClock, 1000);
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js");
  });
}
