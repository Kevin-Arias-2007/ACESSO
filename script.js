// Configuración por defecto
const DEFAULT_DATA = {
  nameLine1: "KEVIN ADRIAN A***",
  nameLine2: "R***",
  code: "202512908",
  email: "U202512908@upc.edu.pe",
  bannerId: "N04713978",
  career: "ING. SISTEMAS DE INFORMACIÓN",
  campus: "Campus San Isidro",
  photo: "foto.jpg"
};

const STORAGE_KEY = "tiu_virtual_custom_data_v2";
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

// Vistas y navegación
const viewTiu = document.getElementById("view-tiu");
const btnOpenTiu = document.getElementById("btn-open-tiu");
const btnBackTiu = document.getElementById("btn-back-tiu");
const tabPerfil = document.getElementById("tab-perfil");
const btnCopyEmail = document.getElementById("btn-copy-email");
const toastEl = document.getElementById("toast");

// Elementos de Vista Perfil
const elPerfilPhoto = document.getElementById("perfil-photo");
const elPerfilName = document.getElementById("perfil-name");
const elPerfilCareer = document.getElementById("perfil-career");
const elPerfilCampus = document.getElementById("perfil-campus");
const elPerfilEmail = document.getElementById("perfil-email");
const elPerfilCode = document.getElementById("perfil-code");
const elPerfilBanner = document.getElementById("perfil-banner");

// Elementos de Vista TIU Virtual
const elTime = document.getElementById("clock-time");
const elDate = document.getElementById("clock-date");
const elTiuPhoto = document.getElementById("tiu-photo");
const elTiuName1 = document.getElementById("tiu-name-line1");
const elTiuName2 = document.getElementById("tiu-name-line2");
const elTiuCode = document.getElementById("tiu-code");
const elTiuBanner = document.getElementById("tiu-banner");
const elTiuCareer = document.getElementById("tiu-career");
const elTiuCampus = document.getElementById("tiu-campus");

// Modal de edición
const modal = document.getElementById("config-modal");
const btnCloseModal = document.getElementById("btn-close-modal");
const btnReset = document.getElementById("btn-reset");
const form = document.getElementById("config-form");

const inputName1 = document.getElementById("input-name1");
const inputName2 = document.getElementById("input-name2");
const inputCode = document.getElementById("input-code");
const inputEmail = document.getElementById("input-email");
const inputBanner = document.getElementById("input-banner");
const inputCareer = document.getElementById("input-career");
const inputCampus = document.getElementById("input-campus");
const inputPhoto = document.getElementById("input-photo");
const photoStatus = document.getElementById("photo-status");

let pendingPhotoDataUrl = null;
let toastTimer = null;

// Silueta de respaldo si falta foto.jpg
const FALLBACK_AVATAR =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 200">
      <rect width="160" height="200" fill="#eef0f6"/>
      <circle cx="80" cy="72" r="34" fill="#c7cddc"/>
      <path d="M22 195 C26 142 50 122 80 122 C110 122 134 142 138 195 Z" fill="#c7cddc"/>
    </svg>`
  );

function attachFallback(img) {
  img.addEventListener("error", () => {
    if (img.src !== FALLBACK_AVATAR) {
      img.src = FALLBACK_AVATAR;
    }
  });
}

attachFallback(elPerfilPhoto);
attachFallback(elTiuPhoto);

// Toast informativo breve
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 1900);
}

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

// Carga y renderizado sincronizado en AMBAS pantallas
function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_DATA, ...JSON.parse(saved) } : { ...DEFAULT_DATA };
  } catch {
    return { ...DEFAULT_DATA };
  }
}

function renderData(data) {
  const fullName = `${data.nameLine1} ${data.nameLine2}`.trim();
  const emailValue = data.email && data.email.trim()
    ? data.email.trim()
    : `U${data.code}@upc.edu.pe`;
  const photoSrc = data.photo || DEFAULT_DATA.photo;

  // 1. Actualizar pantalla Perfil
  elPerfilName.textContent = fullName;
  elPerfilCareer.textContent = data.career;
  elPerfilCampus.textContent = data.campus;
  elPerfilEmail.textContent = emailValue;
  elPerfilCode.textContent = data.code;
  elPerfilBanner.textContent = data.bannerId;
  elPerfilPhoto.src = photoSrc;

  // 2. Actualizar pantalla TIU Virtual
  elTiuName1.textContent = data.nameLine1;
  elTiuName2.textContent = data.nameLine2;
  elTiuName2.style.display = data.nameLine2.trim() ? "block" : "none";
  elTiuCode.textContent = data.code;
  elTiuBanner.textContent = data.bannerId;
  elTiuCareer.textContent = data.career;
  elTiuCampus.textContent = data.campus;
  elTiuPhoto.src = photoSrc;
}

// Navegación entre Perfil y TIU Virtual (con soporte al botón Atrás de Android)
function openTiuView() {
  viewTiu.classList.add("is-open");
  viewTiu.setAttribute("aria-hidden", "false");
  if (!history.state || history.state.view !== "tiu") {
    history.pushState({ view: "tiu" }, "");
  }
}

function closeTiuView() {
  viewTiu.classList.remove("is-open");
  viewTiu.setAttribute("aria-hidden", "true");
}

btnOpenTiu.addEventListener("click", openTiuView);

btnBackTiu.addEventListener("click", () => {
  if (history.state && history.state.view === "tiu") {
    history.back();
  } else {
    closeTiuView();
  }
});

window.addEventListener("popstate", () => {
  if (!modal.hidden) {
    closeModal();
    return;
  }
  if (viewTiu.classList.contains("is-open")) {
    closeTiuView();
  }
});

// Copiar correo al portapapeles
btnCopyEmail.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(elPerfilEmail.textContent);
    showToast("Correo copiado");
  } catch {
    showToast("No se pudo copiar");
  }
});

// Redimensiona y comprime cualquier foto de la galería para guardarla sin límites
function optimizeUploadedPhoto(file, maxDimension = 640, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Error leyendo la imagen"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Formato de imagen inválido"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Modal oculto activado al tocar la pestaña "Perfil" de abajo
function openModal() {
  const current = loadData();
  inputName1.value = current.nameLine1;
  inputName2.value = current.nameLine2;
  inputCode.value = current.code;
  inputEmail.value = current.email || `U${current.code}@upc.edu.pe`;
  inputBanner.value = current.bannerId;
  inputCareer.value = current.career;
  inputCampus.value = current.campus;
  inputPhoto.value = "";
  photoStatus.textContent = "";
  pendingPhotoDataUrl = null;
  modal.hidden = false;
}

function closeModal() {
  modal.hidden = true;
}

tabPerfil.addEventListener("click", openModal);
btnCloseModal.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

inputPhoto.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  photoStatus.textContent = "Ajustando foto...";
  try {
    pendingPhotoDataUrl = await optimizeUploadedPhoto(file);
    photoStatus.textContent = "Foto lista y optimizada";
  } catch {
    pendingPhotoDataUrl = null;
    photoStatus.textContent = "No se pudo procesar esa imagen";
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const current = loadData();
  const newCode = inputCode.value.trim();
  const typedEmail = inputEmail.value.trim();

  const updated = {
    nameLine1: inputName1.value.trim(),
    nameLine2: inputName2.value.trim(),
    code: newCode,
    email: typedEmail || `U${newCode}@upc.edu.pe`,
    bannerId: inputBanner.value.trim(),
    career: inputCareer.value.trim(),
    campus: inputCampus.value.trim(),
    photo: pendingPhotoDataUrl || current.photo
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    showToast("Guardado solo para esta sesión");
  }

  renderData(updated);
  closeModal();
  showToast("Datos actualizados");
});

btnReset.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderData(DEFAULT_DATA);
  closeModal();
  showToast("Datos restablecidos");
});

// Inicialización
renderData(loadData());
updateClock();
setInterval(updateClock, 1000);

// Registro del Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js");
  });
}
