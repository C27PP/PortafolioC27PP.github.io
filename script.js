const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
const TOTAL_CHANNELS = 12; // 4 columnas y 3 filas

// -- Mi Perfil en el canal 1 --
const ABOUT_CHANNEL = {
  isProfile: true,
  title: "Sobre Mi",
  description:
    "Desarrollador de software con experiencia creando mini proyectos y colaborando en equipos de desarrollo. Apasionado por construir soluciones del lado del software.",
  technologies: ["Java", "Python", "HTML", "CSS", "JavaScript", "SQL Server", "GitHub"],
  repository: "https://github.com/C27PP",
  images: []
};

// -- 1. Sonidos estilo Wii de Web Audio API --
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playWiiSound(type = "hover") {
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === "hover") {
    // Sonido al pasar el cursor por un canal
    osc.type = "sine";
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.start(now);
    osc.stop(now + 0.07);
  } else if (type === "click") {
    // Sonido al abrir o cerrar un canal
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.setValueAtTime(780, now + 0.07);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.18);
  }
}

// -- 2. Relog y fecha en el footer --
function updateWiiClock() {
  const now = new Date();
  const timeEl = document.getElementById("clockTime");
  const dateEl = document.getElementById("clockDate");

  // Hora en formato 12h (Ej. 10:06 PM)
  timeEl.textContent = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });

  // Fecha corta (Ej. Lun 30/11)
  const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const dayName = days[now.getDay()];
  const dayNum = String(now.getDate()).padStart(2, "0");
  const monthNum = String(now.getMonth() + 1).padStart(2, "0");

  dateEl.textContent = `${dayName} ${dayNum}/${monthNum}`;
}

updateWiiClock();
setInterval(updateWiiClock, 1000);

// -- 3. Cargar proyectos con GET/publicProjects/267652 --
const grid = document.getElementById("channelsGrid");
const modal = document.getElementById("channelModal");

async function loadPortfolio(itsonId) {
  try {
    const res = await fetch(`${API_BASE}/publicProjects/${itsonId}`);
    if (!res.ok) throw new Error("No se pudieron cargar los proyectos");

    const projects = await res.json();
    // ABOUT_CHANNEL en el primer canal
    renderChannels([ABOUT_CHANNEL, ...projects]);
  } catch (error) {
    console.error(error);
    // Si falla la API solo muestra mi perfil
    renderChannels([ABOUT_CHANNEL]);
  }
}

function renderChannels(projects) {
  grid.innerHTML = "";

  // Crear canales para cada proyecto
  projects.forEach((project, index) => {
    const channel = document.createElement("button");
    channel.type = "button";
    channel.className = "channel active";

    // Si el proyecto tiene imagen, usar la primera como fondo translucido
    const firstImage = Array.isArray(project.images) && project.images[0] ? project.images[0] : "";
    const thumbHTML = firstImage
      ? `<img src="${firstImage}" alt="" class="channel-thumb" onerror="this.style.display='none'">`
      : "";

    // icono para el primer canal y numero para los proyectos
    const iconLabel = project.isProfile ? "👤" : index;

    channel.innerHTML = `
      ${thumbHTML}
      <div class="channel-content">
        <div class="channel-icon">${iconLabel}</div>
        <span class="channel-title">${project.title}</span>
      </div>
    `;

    // Sonido al pasar el mouse y al hacer clic para ver detalles
    channel.addEventListener("mouseenter", () => playWiiSound("hover"));
    channel.addEventListener("click", () => {
      playWiiSound("click");
      openProjectModal(project);
    });

    grid.appendChild(channel);
  });

  // Rellenar canales vacios hasta llegar a 12
  const emptySlots = Math.max(0, TOTAL_CHANNELS - projects.length);
  for (let i = 0; i < emptySlots; i++) {
    const emptyChannel = document.createElement("div");
    emptyChannel.className = "channel empty";
    emptyChannel.setAttribute("aria-hidden", "true");
    grid.appendChild(emptyChannel);
  }
}

// -- 4. Modal de detalle del Proyecto --
function openProjectModal(project) {
  const modalImg = document.getElementById("modalImage");
  const modalFallback = document.getElementById("modalFallbackBanner");
  const modalBannerTitle = document.getElementById("modalBannerTitle");
  const modalTechs = document.getElementById("modalTechs");
  const repoBtn = document.getElementById("modalRepoBtn");

  document.getElementById("modalTitle").textContent = project.title;
  document.getElementById("modalDesc").textContent = project.description;
  modalBannerTitle.textContent = project.isProfile ? "Trayectoria y Herramientas" : project.title;

  // Configurar imagen o banner alternativo
  const firstImage = Array.isArray(project.images) && project.images[0] ? project.images[0] : "";
  if (firstImage) {
    modalImg.src = firstImage;
    modalImg.style.display = "block";
    modalFallback.style.display = "none";
    modalImg.onerror = () => {
      modalImg.style.display = "none";
      modalFallback.style.display = "flex";
    };
  } else {
    modalImg.style.display = "none";
    modalFallback.style.display = "flex";
  }

  // Etiquetas de tecnologias
  modalTechs.innerHTML = "";
  if (Array.isArray(project.technologies)) {
    project.technologies.forEach((tech) => {
      const span = document.createElement("span");
      span.className = "tech-tag";
      span.textContent = tech;
      modalTechs.appendChild(span);
    });
  }

  // Mostrar boton de repositorio solo si el proyecto tiene enlace
  if (project.repository) {
    repoBtn.href = project.repository;
    repoBtn.textContent = project.isProfile ? "Ver GitHub" : "Comenzar (Repositorio)";
    repoBtn.style.display = "inline-block";
  } else {
    repoBtn.style.display = "none";
  }

  modal.showModal();
}

// Cerrar modal con boton o haciendo clic fuera
document.getElementById("closeModalBtn").addEventListener("click", () => {
  playWiiSound("click");
  modal.close();
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    playWiiSound("click");
    modal.close();
  }
});

// Iniciar carga al abrir la pagina
loadPortfolio("267652").then(console.log).catch(console.error);
