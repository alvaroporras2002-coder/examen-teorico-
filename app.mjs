import { EXAM, SOURCES, TOPIC_MAP, TOPICS, TRACKS } from "./content.mjs";
import { ACHIEVEMENTS, BY_ID, STORAGE_KEY, createSession, dayKey, freshState, loadState, metrics, poolFor, recordResult, scoreSession, topicProgress } from "./study.mjs";
import { playMotion, playSound } from "./motion.mjs";
import { diagram, icon } from "./visuals.mjs";
import { PHOTOS } from "./photos.mjs";

const $ = (selector) => document.querySelector(selector);
const topbar = $("#topbar");
const screen = $("#screen");
const tabs = $("#tabs");
const notice = $("#notice");
const modal = $("#modal");

let state = loadState({
  getItem: (key) => localStorage.getItem(key),
});
let tab = "inicio";
let view = { name: "main" };
let setup = { track: state.profile.track || "", examDate: state.profile.examDate };
let practice = { count: 10, topic: "all" };
let timer;
let toastTimer;
let installPrompt;
let confirmation;
let presentedPhoto;
let latestResult;
let finishing = false;

const nav = [
  ["inicio", "home", "Inicio"],
  ["estudiar", "book", "Estudiar"],
  ["practicar", "target", "Practicar"],
  ["perfil", "user", "Perfil"],
];
const modeLabels = { practice: "Práctica", exam: "Simulacro", review: "Repaso de errores" };
const isReady = () => state.profile.onboarded && state.profile.track in TRACKS;
const motion = (element, event) => playMotion(element, event, state.profile.motion);
const sound = (kind) => playSound(kind, state.profile);
const photoSrc = (id) => "./assets/photos/" + id + ".webp";
const validTopics = () => TOPICS.filter((topic) => !topic.lane || topic.lane === state.profile.track);
const currentHistory = () => state.history.filter((result) => result.track === state.profile.track);
const trackIcon = (track = state.profile.track) => track === "moto" ? "moto" : "car";
const safeValue = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));
const button = (text, action, pictogram, kind = "primary", attributes = "") =>
  `<button type="button" class="button ${kind}" data-action="${action}" ${attributes}>${pictogram ? icon(pictogram,18) : ""}<span>${text}</span></button>`;
const pill = (text, action, selected, value) =>
  `<button type="button" class="pill" data-action="${action}" data-value="${value}" aria-pressed="${selected}">${text}</button>`;
const sourceLink = (key) => {
  const [label, link] = SOURCES[key];
  return `<a class="source" href="${link}" target="_blank" rel="noopener noreferrer">${icon("external",15)} <span>${label}</span></a>`;
};
const progressBar = (value, total, label) =>
  `<progress class="progress-bar" value="${value}" max="${total || 1}" aria-label="${label}"></progress>`;
const image = (id, alt = "") =>
  `<img src="${photoSrc(id)}" alt="${safeValue(alt)}" loading="lazy" decoding="async">`;
const tileIcon = (name,color = "sage") => `<span class="tile-icon ${color}">${icon(name,22)}</span>`;
const photoList = (topic) => PHOTOS.filter((photo) => topic === "all" ? (!TOPIC_MAP[photo.category]?.lane || TOPIC_MAP[photo.category].lane === state.profile.track) : photo.category === (TOPIC_MAP[topic]?.photoCategory || topic));
const photoForQuestion = (question) => {
  const photos = photoList(question.topic);
  const number = Number(question.id.split("-").at(-1));
  return photos.length ? photos[(number - 1) % photos.length] : null;
};

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function formattedDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  return new Intl.DateTimeFormat("es-CR", { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(value + "T12:00:00Z"));
}

function dateMessage() {
  const target = state.profile.examDate;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(target)) return "";
  const today = dayKey();
  const days = Math.round((new Date(target) - new Date(today)) / 86400000);
  if (days < 0) return `Tu cita fue el ${formattedDate(target)}`;
  if (days === 0) return "Tu examen es hoy";
  if (days === 1) return "Tu examen es mañana";
  return `Faltan ${days} días para tu examen`;
}

function header() {
  const logo = `<span class="brand-mark">${icon("route",23)}</span><span>Ruta Tica<small>Teórico de manejo</small></span>`;
  if (!isReady()) return `<div class="brand">${logo}</div>`;
  if (view.name === "session" && state.active) {
    const item = state.active;
    return `<button class="icon-button" data-action="exit-session" aria-label="Salir de la sesión">${icon("close")}</button>
      <span class="top-title">${modeLabels[item.mode]}</span>
      ${item.mode === "exam" ? `<span class="timer">${icon("clock",16)} <span id="time-left">50:00</span></span>` : `<span class="top-count">${item.index + 1}/${item.entries.length}</span>`}`;
  }
  if (view.name !== "main") {
    const title = { lesson: "Estudiar", gallery: "Guías visuales", result: "Resultados", history: "Historial", sources: "Fuentes", awards: "Logros" }[view.name];
    return `<button class="icon-button" data-action="back" aria-label="Volver">${icon("back")}</button><span class="top-title">${title || ""}</span><span class="header-space"></span>`;
  }
  return `<button class="brand" data-action="tab" data-value="inicio" aria-label="Ruta Tica, inicio">${logo}</button>
    <button class="track-badge" data-action="tab" data-value="perfil" aria-label="Perfil de ${TRACKS[state.profile.track]}">${icon(trackIcon(),17)} ${state.profile.track === "moto" ? "Clase A" : "Clase B"}</button>`;
}

function onboarding() {
  return `<section class="onboard">
    <figure class="welcome-photo"><img src="${photoSrc("hero")}" alt="Camino de montaña en el Valle Central" fetchpriority="high"></figure>
    <h1>Prepará tu teórico</h1><p class="lead">Elegí la licencia para ver las preguntas que te corresponden.</p>
    <div class="track-grid" role="group" aria-label="Tipo de licencia">
      ${Object.entries(TRACKS).map(([id,label]) => `<button type="button" data-action="pick-track" data-value="${id}" class="track-choice" aria-pressed="${setup.track === id}">${icon(trackIcon(id),25)}<strong>${label}</strong><small>Clase ${id === "auto" ? "B" : "A"}</small></button>`).join("")}
    </div>
    <label class="field">Fecha de examen <small>Opcional</small><input type="date" id="setup-date" value="${safeValue(setup.examDate)}"></label>
    ${button("Empezar a estudiar","onboard","arrow","primary wide",setup.track ? "" : "disabled")}
  </section>`;
}

function home() {
  const history = currentHistory();
  const now = dayKey();
  const today = history.filter((item) => item.day === now).reduce((sum,item) => sum + item.answered, 0);
  const active = state.active;
  const topic = topicProgress(state.profile.track, state.stats).sort((a,b) => b.misses - a.misses || a.seen - b.seen)[0];
  const recommended = TOPIC_MAP[topic?.misses ? topic.id : "senales"];
  const cue = dateMessage();
  return `<section class="dashboard">
    <div class="hero">
      <img src="${photoSrc("hero")}" alt="" fetchpriority="high">
      <div class="hero-inner">
        <span class="hero-label">${icon(trackIcon(),16)} ${TRACKS[state.profile.track]} <span>·</span> Costa Rica</span>
        <h1>Prepará tu<br>examen teórico</h1>
        ${cue ? `<p>${cue}</p>` : `<p>Práctica y simulacros de manejo</p>`}
        ${button(active ? "Retomar sesión" : "Práctica rápida",active ? "resume" : "quick",active ? "play" : "arrow","hero-button")}
      </div>
    </div>
    <div class="section-heading"><h2>Tu preparación</h2><button class="text-button" data-action="history">Ver historial ${icon("chevron",15)}</button></div>
    <div class="summary">
      <div class="summary-cell">${tileIcon("target")}<div><small>Meta de hoy</small><strong>${Math.min(today,state.profile.goal)}<em> / ${state.profile.goal}</em></strong></div></div>
      <div class="summary-cell">${tileIcon("flame","amber")}<div><small>Racha</small><strong>${metrics(state).streak}<em> días</em></strong></div></div>
    </div>
    <div class="section-heading"><h2>Practicá por tu cuenta</h2></div>
    <div class="stack">
      ${actionCard(recommended.icon,recommended.color,recommended.title,topic?.misses ? "Reforzá las preguntas que te costaron" : "Tema recomendado para empezar","lesson",recommended.id)}
      ${actionCard("clock","blue","Simulacro completo","40 preguntas · 50 min","exam-intro")}
      ${actionCard("images","amber","Guías visuales","Fotos y diagramas por tema","gallery","all")}
    </div>
  </section>`;
}

function actionCard(name, color, title, description, action, value = "") {
  return `<button class="action-card" data-action="${action}" data-value="${value}">${tileIcon(name,color)}
    <span class="action-copy"><strong>${title}</strong><small>${description}</small></span>${icon("chevron",18)}</button>`;
}

function study() {
  const progress = Object.fromEntries(topicProgress(state.profile.track,state.stats).map((item) => [item.id,item]));
  return `<section><h1>Estudiar</h1><p class="lead">Aprendé las reglas y aplicalas a situaciones de calle.</p>
    ${actionCard("images","amber","Guías visuales",`${photoList("all").length} fotos de tu ruta`,"gallery","all")}
    <div class="section-heading"><h2>Temas de ${TRACKS[state.profile.track].toLowerCase()}</h2></div>
    <div class="stack">${validTopics().map((topic) => {
      const data = progress[topic.id];
      const description = data.seen ? `${data.seen} de ${data.count} preguntas vistas` : `${data.count} preguntas${topic.focus ? " · tema clave" : ""}`;
      return actionCard(topic.icon,topic.color,topic.title,description,"lesson",topic.id);
    }).join("")}</div>
    ${button("Consultar fuentes","sources","external","secondary wide")}
  </section>`;
}

function lesson() {
  const topic = TOPIC_MAP[view.topic];
  const photos = photoList(topic.id);
  return `<section><span class="topic-kicker">${icon(topic.icon,17)} Tema de estudio</span><h1>${topic.title}</h1><p class="lead">${topic.intro}</p>
    <figure class="visual-frame">${diagram(topic.image)}</figure>
    <ul class="lesson-points">${topic.notes.map((item) => `<li>${tileIcon("check")}<p>${item}</p></li>`).join("")}</ul>
    ${sourceLink(topic.source)}
    <div class="lesson-cta">${button("Practicar este tema","practice-topic","arrow","primary wide",`data-value="${topic.id}"`)}</div>
    ${state.profile.photos && photos.length ? `<div class="section-heading"><h2>Ejemplos visuales</h2><button class="text-button" data-action="gallery" data-value="${topic.id}">Ver todas ${icon("chevron",15)}</button></div>
      <div class="photo-grid">${photos.slice(0,2).map(photoTile).join("")}</div>` : ""}
  </section>`;
}

function photoTile(photo) {
  return `<button class="photo-card" data-action="photo" data-value="${photo.id}">
    ${image(photo.id,"")}<span>${photo.title}</span></button>`;
}

function gallery() {
  const selected = view.topic || "all";
  return `<section><h1>Guías visuales</h1><p class="lead">Explorá escenas de conducción y volvé al tema para consultar la regla.</p>
    <label class="field">Tema<select data-setting="gallery">
      <option value="all">Todos los temas de mi licencia</option>
      ${validTopics().map((topic) => `<option value="${topic.id}" ${topic.id === selected ? "selected" : ""}>${topic.title}</option>`).join("")}
    </select></label>
    <div class="photo-grid">${photoList(selected).map(photoTile).join("") || '<p class="empty">Todavía no hay fotos en este tema.</p>'}</div></section>`;
}

function practicePage() {
  const errors = poolFor(state.profile.track).filter((q) => state.stats[q.id]?.needsReview).length;
  const available = poolFor(state.profile.track,practice.topic).length;
  return `<section><h1>Practicar</h1><p class="lead">Elegí una tanda o ensayá el examen completo.</p>
    ${state.active ? actionCard("play","sage","Retomar sesión",modeLabels[state.active.mode],"resume") : ""}
    <div class="panel">
      <h2>Armá tu práctica</h2>
      <label class="field">Tema<select data-setting="practice-topic">
        <option value="all">Mezclar todos los temas</option>
        <option value="focus" ${practice.topic === "focus" ? "selected" : ""}>Temas clave de repaso</option>
        ${validTopics().map((topic) => `<option value="${topic.id}" ${topic.id === practice.topic ? "selected" : ""}>${topic.title}</option>`).join("")}
      </select></label>
      <p class="input-label">Cantidad de preguntas</p>
      <div class="pills">${[5,10,20].map((count) => pill(String(count),"length",practice.count === count,count)).join("")}</div>
      ${button(`Empezar · ${Math.min(practice.count,available)} preguntas`,"start-practice","arrow","primary wide")}
    </div>
    <div class="stack spaced">
      ${actionCard("clock","blue","Simulacro completo","40 preguntas · 50 minutos","exam-intro")}
      ${actionCard("redo","amber","Mis errores",errors ? `${errors} preguntas para repasar` : "Tus errores aparecerán aquí","start-review")}
    </div></section>`;
}

function sessionPage() {
  const { entries, index, mode } = state.active;
  const entry = entries[index];
  const question = BY_ID[entry.id];
  const answered = entries.filter((item) => item.answer !== null).length;
  const learning = mode !== "exam";
  const reveal = learning && entry.answer !== null;
  const correct = entry.answer === 0;
  const photo = reveal && state.profile.photos ? photoForQuestion(question) : null;
  return `<section class="question-screen">
    <div class="question-progress"><span>${TOPIC_MAP[question.topic].title}</span><span>${answered}/${entries.length} respondidas</span></div>
    ${progressBar(answered,entries.length,"Preguntas respondidas")}
    <h1 class="question-title">${question.text}</h1>
    ${question.visual ? `<figure class="visual-frame question-visual">${diagram(question.visual)}</figure>` : ""}
    <div class="options" role="group" aria-label="Opciones de respuesta">
      ${entry.order.map((choice,i) => {
        const selected = entry.answer === choice;
        const feedback = reveal && choice === 0 ? " right" : reveal && selected ? " wrong" : selected ? " selected" : "";
        return `<button class="option${feedback}" data-action="answer" data-value="${choice}" aria-pressed="${selected}" ${reveal ? 'aria-disabled="true"' : ""}>
          <span class="option-key">${"ABC"[i]}</span><span>${question.options[choice]}</span>
          ${reveal && choice === 0 ? icon("check",19) : reveal && selected ? icon("close",19) : ""}</button>`;
      }).join("")}
    </div>
    ${reveal ? `<div class="feedback ${correct ? "positive" : "negative"}"><strong>${correct ? "¡Correcto!" : "Repasá esta regla"}</strong><p>${question.explanation}</p>${sourceLink(question.source)}
      ${photo ? `<button class="feedback-photo" data-action="photo" data-value="${photo.id}">${image(photo.id,"")}<span>Foto del tema<small>${photo.title}</small></span>${icon("chevron",15)}</button>` : ""}</div>` : ""}
    <div class="session-actions">
      ${learning ? button(index === entries.length - 1 ? "Ver resultado" : "Siguiente pregunta","next","arrow","primary wide",reveal ? "" : "disabled")
        : `<div class="exam-actions">${button("Anterior","previous","back","secondary",index === 0 ? "disabled" : "")}
          ${button(index === entries.length - 1 ? "Entregar" : "Siguiente",index === entries.length - 1 ? "finish-exam" : "next","arrow","primary")}</div>
          <details class="question-index" ${view.indexOpen ? "open" : ""}>
            <summary>Ir a una pregunta</summary>
            <div class="index-grid">${entries.map((item,i) => `<button class="index-key ${item.answer !== null ? "done" : ""}" data-action="jump" data-value="${i}" ${i === index ? 'aria-current="step"' : ""} aria-label="Pregunta ${i + 1}${item.answer !== null ? ", respondida" : ""}">${i + 1}</button>`).join("")}</div>
          </details>
          ${index !== entries.length - 1 ? `<button class="underlined" data-action="finish-exam">Entregar simulacro</button>` : ""}`}
    </div></section>`;
}

function resultPage() {
  const result = latestResult;
  const exam = result.mode === "exam";
  const title = exam ? (result.passed ? "Meta alcanzada" : "Seguís en práctica") : "Sesión completada";
  const incorrect = result.entries.filter((entry) => entry.answer !== 0);
  const rows = view.filter === "all" ? result.entries : incorrect;
  return `<section><div class="result-hero">
      <span class="result-icon">${icon(result.passed || !exam ? "trophy" : "target",37)}</span>
      <h1>${title}</h1><strong class="result-number">${result.percent}<small>/100</small></strong>
      <p>${result.correct} de ${result.total} correctas${exam ? " · meta: 28 aciertos" : ""}</p>
      ${result.total !== result.answered ? `<p>${result.total - result.answered} sin responder</p>` : ""}
    </div>
    ${view.earned?.length ? `<div class="earned-banner">${tileIcon("spark","amber")}<div><strong>${view.earned.length === 1 ? "Nuevo logro" : "Nuevos logros"}</strong><p>${view.earned.map((a) => a.title).join(" · ")}</p></div></div>` : ""}
    <div class="result-cta">${button(incorrect.length ? "Repasar errores" : "Practicar otra vez",incorrect.length ? "start-review" : "start-practice",incorrect.length ? "redo" : "arrow","primary wide")}</div>
    <div class="section-heading"><h2>Revisá tus respuestas</h2></div>
    <div class="pills result-filters">${pill(`Errores (${incorrect.length})`,"result-filter",view.filter !== "all","wrong")}${pill("Todas","result-filter",view.filter === "all","all")}</div>
    <div class="stack">${rows.map((entry) => {
      const q = BY_ID[entry.id];
      return `<details class="review-item"><summary>${tileIcon(entry.answer === 0 ? "check" : "close",entry.answer === 0 ? "sage" : "amber")}<span>${q.text}</span>${icon("down",15)}</summary>
        <div><p><strong>Tu respuesta</strong> ${entry.answer === null ? "Sin responder" : q.options[entry.answer]}</p><p><strong>Correcta</strong> ${q.options[0]}</p><p>${q.explanation}</p>${sourceLink(q.source)}</div></details>`;
    }).join("") || '<p class="empty">Aciertos en todas las preguntas de esta sesión.</p>'}</div>
  </section>`;
}

function profile() {
  const settings = state.profile;
  const stats = metrics(state);
  return `<section><h1>Perfil</h1>
    <div class="profile-card">${tileIcon(trackIcon())}<div><h2>${TRACKS[settings.track]}</h2><p>${poolFor(settings.track).length} preguntas para tu licencia</p></div></div>
    <div class="stack spaced">
      ${actionCard("trophy","amber","Logros",`${state.earned.length} de ${ACHIEVEMENTS.length} desbloqueados`,"awards")}
      ${actionCard("chart","blue","Historial y progreso",`${currentHistory().length} sesiones en esta licencia`,"history")}
    </div>
    <div class="section-heading"><h2>Configuración</h2></div>
    <div class="panel settings">
      <label class="field">Tipo de licencia<select data-setting="track">
        ${Object.entries(TRACKS).map(([id,label]) => `<option value="${id}" ${settings.track === id ? "selected" : ""}>${label}</option>`).join("")}</select></label>
      <label class="field">Fecha de examen <small>Opcional</small><input type="date" data-setting="examDate" value="${safeValue(settings.examDate)}"></label>
      <label class="field">Meta diaria<select data-setting="goal">${[5,10,15,20,30,40].map((count) => `<option value="${count}" ${settings.goal === count ? "selected" : ""}>${count} preguntas</option>`).join("")}</select></label>
      <label class="toggle-row"><span>${icon("volume",20)} Sonidos</span><input type="checkbox" role="switch" data-setting="sound" ${settings.sound ? "checked" : ""}></label>
      <label class="field">Volumen <output id="volume-value">${settings.volume}%</output><input type="range" min="0" max="100" step="5" data-setting="volume" value="${settings.volume}" ${settings.sound ? "" : "disabled"}></label>
      <button class="text-button sound-test" data-action="sound-test" ${settings.sound ? "" : "disabled"}>${icon("play",16)} Probar sonido</button>
      <label class="toggle-row"><span>${icon("phone",20)} Vibración</span><input type="checkbox" role="switch" data-setting="vibration" ${settings.vibration ? "checked" : ""}></label>
      <label class="field">Animaciones<select data-setting="motion">
        <option value="auto" ${settings.motion === "auto" ? "selected" : ""}>Completas</option>
        <option value="subtle" ${settings.motion === "subtle" ? "selected" : ""}>Suaves</option>
        <option value="off" ${settings.motion === "off" ? "selected" : ""}>Desactivadas</option>
      </select></label>
      <label class="toggle-row"><span>${icon("images",20)} Fotos en prácticas y lecciones</span><input type="checkbox" role="switch" data-setting="photos" ${settings.photos ? "checked" : ""}></label>
      <label class="field">Apariencia<select data-setting="theme">
        <option value="light" ${settings.theme === "light" ? "selected" : ""}>Clara</option>
        <option value="dark" ${settings.theme === "dark" ? "selected" : ""}>Oscura</option>
      </select></label>
    </div>
    <div class="stack spaced">
      ${actionCard("phone","sage","Instalar en el teléfono","Agregá Ruta Tica a tu pantalla de inicio","install")}
      ${actionCard("book","blue","Fuentes de estudio","Manuales y normativa de Costa Rica","sources")}
      ${button("Borrar progreso y configuración","reset","trash","secondary danger wide")}
    </div>
    <p class="muted local-note">${stats.sessions ? "Tu progreso está guardado en este dispositivo." : "Tu configuración se guarda en este dispositivo."}</p>
  </section>`;
}

function historyPage() {
  return `<section><h1>Tu progreso</h1><p class="lead">${TRACKS[state.profile.track]}</p>
    <div class="panel topic-progress"><h2>Preguntas por tema</h2>
    ${topicProgress(state.profile.track,state.stats).map((item) => `<div class="topic-progress-row"><div><strong>${TOPIC_MAP[item.id].title}</strong><span>${item.seen}/${item.count}</span></div>${progressBar(item.seen,item.count,TOPIC_MAP[item.id].title)}</div>`).join("")}</div>
    <div class="section-heading"><h2>Sesiones recientes</h2></div>
    <div class="stack">${currentHistory().slice(0,25).map((item) => actionCard(item.mode === "exam" ? "clock" : "target","sage",modeLabels[item.mode],`${formattedDate(item.day)} · ${item.correct}/${item.total} correctas`,"history-result",item.startedAt)).join("") || '<p class="empty">Completá una práctica para ver tu historial.</p>'}</div>
  </section>`;
}

function awardsPage() {
  const stats = metrics(state);
  return `<section><h1>Logros</h1><p class="lead">${state.earned.length} de ${ACHIEVEMENTS.length} desbloqueados</p>
    <div class="award-grid">${ACHIEVEMENTS.map((award) => {
      const earned = state.earned.includes(award.id);
      return `<article class="award ${earned ? "unlocked" : ""}">${tileIcon(award.icon,earned ? "amber" : "sage")}<h2>${award.title}</h2><p>${award.description}</p>
        ${progressBar(earned ? award.goal : Math.min(stats[award.metric],award.goal),award.goal,award.title)}<small>${earned ? "Desbloqueado" : `${Math.min(stats[award.metric],award.goal)}/${award.goal}`}</small></article>`;
    }).join("")}</div></section>`;
}

function sourcesPage() {
  return `<section><h1>Fuentes de estudio</h1><p class="lead">Ruta Tica es una herramienta de práctica independiente. Los ejercicios son originales y la nota del simulacro es orientativa.</p>
    <div class="panel sources"><h2>Manuales y normas</h2>
      ${["manual","imprenta","ley","senales","casco","retencion","licencia","marchamo","formato","tiempo","lluvia"].map(sourceLink).join("")}
    </div>
    <div class="panel sources"><h2>Lecturas complementarias</h2>${["cursoAuto","cursoMoto"].map(sourceLink).join("")}</div>
    <p class="muted">Las fotos generadas ilustran situaciones de referencia. Para señales, marcas y reglas, consultá los diagramas y las fuentes indicadas.</p></section>`;
}

function render(event, { keepScroll = false, focus } = {}) {
  document.documentElement.dataset.theme = state.profile.theme;
  document.documentElement.dataset.motion = state.profile.motion;
  document.querySelector('meta[name="theme-color"]').content = state.profile.theme === "dark" ? "#14201b" : "#f7f4ec";
  topbar.innerHTML = header();
  const hasNav = isReady() && view.name !== "session";
  tabs.hidden = !hasNav;
  tabs.innerHTML = hasNav ? nav.map(([id,pictogram,label]) =>
    `<button data-action="tab" data-value="${id}" ${tab === id ? 'aria-current="page"' : ""}><span>${icon(pictogram,22)}</span><small>${label}</small></button>`).join("") : "";
  const main = { inicio: home, estudiar: study, practicar: practicePage, perfil: profile };
  const views = { lesson, gallery, session: sessionPage, result: resultPage, history: historyPage, sources: sourcesPage, awards: awardsPage };
  screen.innerHTML = isReady() ? (views[view.name] || main[tab])() : onboarding();
  screen.dataset.view = view.name === "main" ? tab : view.name;
  if (!keepScroll) window.scrollTo(0,0);
  if (focus) {
    const destination = screen.querySelector(focus) || screen;
    if (destination.matches("h1")) destination.tabIndex = -1;
    destination.focus({ preventScroll: true });
  }
  if (event) motion(screen,event);
  refreshTimer();
}

function navigate(next, event = "enter") {
  view = next;
  render(event,{ focus: "h1" });
}

function showNotice(message) {
  clearTimeout(toastTimer);
  notice.textContent = message;
  notice.classList.add("visible");
  motion(notice,"toast");
  toastTimer = setTimeout(() => notice.classList.remove("visible"),2750);
}

function showDialog(title, body, actions) {
  modal.setAttribute("aria-labelledby","dialog-title");
  modal.innerHTML = `<div class="dialog-inner"><div class="dialog-top"><h2 id="dialog-title">${title}</h2><button class="icon-button" data-action="close-dialog" aria-label="Cerrar">${icon("close",20)}</button></div>${body}<div class="dialog-actions">${actions}</div></div>`;
  if (!modal.open) modal.showModal();
  motion(modal.querySelector(".dialog-inner"),"modal");
}

function closeDialog() {
  if (modal.open) modal.close();
  confirmation = null;
}

function confirm(title,text,accept,callback) {
  confirmation = callback;
  showDialog(title,`<p>${text}</p>`,button("Cancelar","close-dialog",null,"secondary") + button(accept,"accept",null));
}

function chooseTab(next) {
  tab = next;
  view = { name: "main" };
  sound("tabs");
  render("tab",{ focus: "h1" });
}

function startSession(mode, topic = "all", count = 10) {
  const begin = () => {
    const session = createSession({ mode, topic, count, track: state.profile.track, stats: state.stats });
    if (!session) {
      showNotice(mode === "review" ? "Todavía no hay errores pendientes en esta licencia." : "No hay preguntas disponibles en este tema.");
      return;
    }
    state.active = session;
    save();
    tab = "practicar";
    navigate({ name: "session" },"question");
  };
  if (state.active) confirm("Ya hay una sesión en curso","Si empezás una nueva, se borra esa sesión sin terminar.","Empezar nueva",begin);
  else begin();
}

function examIntro() {
  confirmation = () => startSession("exam");
  showDialog("Simulacro completo",`<ul class="exam-facts"><li>${EXAM.count} preguntas, ${EXAM.seconds / 60} minutos.</li><li>Podés saltar preguntas y volver a ellas.</li><li>Meta de referencia de ${EXAM.correct} aciertos. La corrección aparece al entregar.</li></ul>`,
    button("Cancelar","close-dialog",null,"secondary") + button("Empezar","accept","play"));
}

function finishSession(expired = false) {
  if (!state.active || finishing) return;
  finishing = true;
  if (modal.open) closeDialog();
  const result = scoreSession(state.active);
  state = recordResult(state,result);
  const scores = metrics(state);
  const newAwards = ACHIEVEMENTS.filter((a) => !state.earned.includes(a.id) && scores[a.metric] >= a.goal);
  state.earned.push(...newAwards.map((item) => item.id));
  save();
  latestResult = result;
  tab = "practicar";
  view = { name: "result", filter: "wrong", earned: newAwards };
  render(null,{ focus: "h1" });
  motion($(".result-icon"),"complete");
  if (newAwards.length) motion($(".earned-banner .tile-icon"),"badge");
  sound(newAwards.length ? "badge" : "complete");
  if (expired) showNotice("Se acabó el tiempo. Guardamos tus respuestas.");
  finishing = false;
}

function isExpired() {
  return state.active?.mode === "exam" && Date.now() >= state.active.deadline;
}

function refreshTimer() {
  clearInterval(timer);
  if (view.name !== "session" || state.active?.mode !== "exam") return;
  const tick = () => {
    if (isExpired()) {
      finishSession(true);
      return;
    }
    const seconds = Math.ceil((state.active.deadline - Date.now()) / 1000);
    const timeElement = $("#time-left");
    if (!timeElement) return;
    timeElement.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,"0")}`;
    timeElement.closest(".timer").classList.toggle("urgent",seconds <= 300);
  };
  tick();
  if (view.name === "session") timer = setInterval(tick,250);
}

function selectAnswer(value) {
  const active = state.active;
  if (!active || isExpired()) {
    if (active) finishSession(true);
    return;
  }
  const entry = active.entries[active.index];
  if (active.mode !== "exam" && entry.answer !== null) return;
  const answer = Number(value);
  entry.answer = answer;
  save();
  render(null,{ keepScroll: true });
  const choice = screen.querySelector(`[data-action="answer"][data-value="${answer}"]`);
  choice?.focus({ preventScroll: true });
  if (active.mode === "exam") {
    sound("tap");
    motion(choice,"mark");
  } else {
    sound(answer === 0 ? "correct" : "wrong");
    motion(choice,answer === 0 ? "correct" : "wrong");
    motion($(".feedback"),"feedback");
  }
  motion($(".progress-bar"),"progress");
}

function moveQuestion(index) {
  const active = state.active;
  if (!active) return;
  if (isExpired()) {
    finishSession(true);
    return;
  }
  if (active.mode !== "exam" && active.entries[active.index].answer === null) return;
  if (index >= active.entries.length) {
    finishSession();
    return;
  }
  if (index < 0) return;
  active.index = index;
  view.indexOpen = false;
  save();
  render("question",{ focus: ".question-title" });
}

function openPhoto(id, direction = 0) {
  const photo = PHOTOS.find((item) => item.id === id);
  if (!photo) return;
  if (!direction) presentedPhoto = { all: view.name === "gallery" ? photoList(view.topic || "all") : photoList(photo.category), id };
  const options = presentedPhoto.all;
  const index = options.findIndex((item) => item.id === id);
  presentedPhoto.id = id;
  const actions = [
    button("Anterior","previous-photo","back","secondary",index <= 0 ? "disabled" : ""),
    button("Siguiente","next-photo","arrow","secondary",index >= options.length - 1 ? "disabled" : ""),
  ].join("");
  showDialog(photo.title,`<figure class="viewer">${image(id,photo.title)}<figcaption>Foto de referencia · ${index + 1} de ${options.length}</figcaption></figure>${sourceLink(TOPIC_MAP[photo.category].source)}`,actions);
  motion(modal.querySelector(".viewer"),"photo");
}

function movePhoto(direction) {
  const photos = presentedPhoto?.all ?? [];
  const current = photos.findIndex((photo) => photo.id === presentedPhoto.id);
  const target = photos[current + direction];
  if (target) openPhoto(target.id,direction);
}

function goBack() {
  if (view.name === "session") {
    chooseTab("practicar");
  } else if (view.name === "gallery" && view.fromLesson) {
    navigate({ name: "lesson", topic: view.fromLesson },"card");
  } else if (view.name === "result" && view.fromHistory) {
    navigate({ name: "history" });
  } else {
    navigate({ name: "main" });
  }
}

const actions = {
  tab: (value) => chooseTab(value),
  back: goBack,
  "pick-track": (value) => {
    setup.track = value;
    render(null,{ keepScroll: true });
    const selection = screen.querySelector(`[data-action="pick-track"][data-value="${value}"]`);
    selection.focus({ preventScroll: true });
    motion(selection,"switch");
  },
  onboard: () => {
    if (!(setup.track in TRACKS)) return;
    state.profile = { ...state.profile, ...setup, onboarded: true };
    const saved = save();
    chooseTab("inicio");
    if (!saved) showNotice("El navegador bloqueó el guardado local.");
  },
  quick: () => startSession("practice","all",5),
  resume: () => {
    if (!state.active) return;
    tab = "practicar";
    if (isExpired()) finishSession(true);
    else navigate({ name: "session" },"question");
  },
  lesson: (value) => navigate({ name: "lesson", topic: value },"card"),
  gallery: (value) => navigate({ name: "gallery", topic: value || "all", fromLesson: view.name === "lesson" ? view.topic : null },"photo"),
  photo: openPhoto,
  "previous-photo": () => movePhoto(-1),
  "next-photo": () => movePhoto(1),
  length: (value) => {
    practice.count = Number(value);
    render(null,{ keepScroll: true });
    const selected = screen.querySelector(`[data-action="length"][data-value="${value}"]`);
    selected.focus({ preventScroll: true });
    motion(selected,"switch");
  },
  "practice-topic": (value) => startSession("practice",value,10),
  "start-practice": () => startSession("practice",practice.topic,practice.count),
  "start-review": () => startSession("review","all",20),
  "exam-intro": examIntro,
  answer: selectAnswer,
  next: () => moveQuestion(state.active.index + 1),
  previous: () => moveQuestion(state.active.index - 1),
  jump: (value) => moveQuestion(Number(value)),
  "finish-exam": () => {
    const remaining = state.active.entries.filter((entry) => entry.answer === null).length;
    confirm("Entregar simulacro",remaining ? `Quedan ${remaining} preguntas sin responder. Se contarán como incorrectas.` : "Vas a ver la nota y la explicación de cada pregunta.","Entregar",() => finishSession());
  },
  "exit-session": () => {
    confirm("Salir de la sesión","Tus respuestas quedan guardadas. Si es un simulacro, el cronómetro sigue corriendo.","Salir",goBack);
  },
  "result-filter": (value) => {
    view.filter = value;
    render(null,{ keepScroll: true, focus: `[data-action="result-filter"][data-value="${value}"]` });
  },
  history: () => navigate({ name: "history" }),
  sources: () => navigate({ name: "sources" }),
  awards: () => navigate({ name: "awards" },"badge"),
  "history-result": (value) => {
    latestResult = currentHistory().find((item) => item.startedAt === Number(value));
    if (latestResult) navigate({ name: "result", filter: "wrong", fromHistory: true });
  },
  "sound-test": () => sound("badge"),
  install: async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      installPrompt = null;
      return;
    }
    showDialog("Instalar Ruta Tica",`<p><strong>iPhone.</strong> Abrí esta página en Safari, tocá Compartir y elegí Agregar a inicio.</p>
      <p><strong>Android.</strong> Abrí el menú del navegador y elegí Instalar app o Agregar a la pantalla de inicio.</p>`,button("Listo","close-dialog",null));
  },
  reset: () => confirm("Borrar tus datos","Se borrarán tu progreso, logros y configuración de este teléfono.","Borrar todo",() => {
    state = freshState();
    setup = { track: "", examDate: "" };
    latestResult = null;
    tab = "inicio";
    view = { name: "main" };
    save();
    render("enter");
  }),
  "close-dialog": closeDialog,
  accept: () => {
    const callback = confirmation;
    closeDialog();
    callback?.();
  },
};

document.addEventListener("click", (event) => {
  const target = event.target.closest("button[data-action]");
  if (!target || target.disabled || target.getAttribute("aria-disabled") === "true") return;
  const { action, value } = target.dataset;
  motion(target,"tap");
  if (!["tab","answer","sound-test"].includes(action)) sound("tap");
  actions[action]?.(value);
});

document.addEventListener("input", (event) => {
  const { target } = event;
  if (target.id === "setup-date") setup.examDate = target.value;
  if (target.dataset.setting === "volume") {
    state.profile.volume = Number(target.value);
    $("#volume-value").value = target.value + "%";
  }
});

document.addEventListener("change", (event) => {
  const control = event.target;
  const key = control.dataset.setting;
  if (!key) return;
  if (key === "practice-topic") {
    practice.topic = control.value;
    render(null,{ keepScroll: true, focus: '[data-setting="practice-topic"]' });
    return;
  }
  if (key === "gallery") {
    view.topic = control.value;
    render("photo",{ keepScroll: true, focus: '[data-setting="gallery"]' });
    return;
  }
  if (key === "track" && state.active && state.active.track !== control.value) {
    const next = control.value;
    control.value = state.profile.track;
    confirm("Cambiar tipo de licencia","La sesión en curso se cerrará. Se mantiene tu historial de ambas licencias.","Cambiar",() => {
      state.active = null;
      state.profile.track = next;
      practice.topic = "all";
      save();
      render("switch",{ keepScroll: true });
    });
    return;
  }
  if (key === "track") practice.topic = "all";
  const value = control.type === "checkbox" ? control.checked : ["volume","goal"].includes(key) ? Number(control.value) : control.value;
  state.profile[key] = value;
  save();
  if (key === "volume") return;
  render(null,{ keepScroll: true, focus: `[data-setting="${key}"]` });
  motion(screen.querySelector(`[data-setting="${key}"]`),"switch");
});

document.addEventListener("toggle", (event) => {
  if (event.target.matches?.(".question-index") && event.target.isConnected) view.indexOpen = event.target.open;
},true);
modal.addEventListener("close",() => {
  if (modal.open) return;
  confirmation = null;
  presentedPhoto = null;
});
window.addEventListener("beforeinstallprompt",(event) => {
  event.preventDefault();
  installPrompt = event;
});
document.addEventListener("visibilitychange",() => {
  if (!document.hidden) refreshTimer();
});
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load",() => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
if (isReady() && isExpired()) finishSession(true);
else render("enter");
