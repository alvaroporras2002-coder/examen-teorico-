const paths = {
  route: '<path d="M5 21c0-6 3-9 8-12 2-1 2-4 2-6m-4 18c0-4 2-5 6-8 4-3 5-7 5-10M8 21h0m4-7 2-2m4-5 .5-2"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/>',
  book: '<path d="M12 6a11 11 0 0 0-9-2v15a11 11 0 0 1 9 2 11 11 0 0 1 9-2V4a11 11 0 0 0-9 2zm0 0v15"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  user: '<circle cx="12" cy="7.5" r="3.5"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
  car: '<path d="m5 11 2-5h10l2 5m-16 0h18v7H3zm2 7v2m14-2v2M7 14h1m8 0h1"/>',
  moto: '<circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="m5 17 4-6h5l2-5h3m-3 0 3 11M8 7h4m-5 4H4"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  play: '<path d="m8 5 12 7-12 7z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flame: '<path d="M12 22a7 7 0 0 1-7-7c0-3 1-5 4-7 0 2 1 3 2 3 2-3 3-5 2-9 5 3 7 7 7 12a7 7 0 0 1-8 8z"/>',
  trophy: '<path d="M8 4h8v8a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 4v4m-4 0h8"/>',
  sign: '<path d="m12 3 9 9-9 9-9-9zM12 8v5m0 3h.01"/>',
  cross: '<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6m-18 0h6v6"/>',
  lanes: '<path d="M5 21 7 3m10 0 2 18m-7-1v-3m0-4v-3m0-4V3"/>',
  shield: '<path d="m12 3 8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-2-3.5M15 5a3 3 0 0 1 0 6"/><circle cx="10" cy="8" r="3"/>',
  gauge: '<path d="M4.9 19a9 9 0 1 1 14.2 0zm7.1-2 4-5m-5 5h2"/>',
  tools: '<path d="M15 7a5 5 0 0 0-6-4l3 3-3 3-3-3a5 5 0 0 0 4 6l8 8 3-3-8-8z"/>',
  alert: '<path d="m12 3 10 18H2zm0 6v5m0 3h.01"/>',
  spark: '<path d="M12 2c1 6 3 8 9 10-6 1-8 3-9 9-1-6-3-8-9-9 6-2 8-4 9-10Z"/>',
  images: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1"/><path d="m3 17 5-4 3 2 4-5 6 6"/>',
  flag: '<path d="M5 22V3m0 1c4-4 9 4 14 1v10c-5 3-10-5-14-1"/>',
  redo: '<path d="M21 4v6h-6M3 20v-6h6m12-4a9 9 0 0 0-16-4M3 14a9 9 0 0 0 16 4"/>',
  chart: '<path d="M4 4v16h16M8 16v-4m5 4V9m5 7V5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m10 3-.7 2.3-2 .9-2.1-1.1-2 2 1.1 2.1-.9 2L1 12l2.4.7.9 2-1.1 2.1 2 2 2.1-1.1 2 .9L10 21h4l.7-2.4 2-.9 2.1 1.1 2-2-1.1-2.1.9-2L23 12l-2.4-.7-.9-2 1.1-2.1-2-2-2.1 1.1-2-.9L14 3z"/>',
  volume: '<path d="M3 9v6h4l5 4V5L7 9zm13 1a4 4 0 0 1 0 4m2-7a7 7 0 0 1 0 10"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  external: '<path d="M13 4h7v7m0-7L9 15m10-1v6H4V5h6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7"/>',
  dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
};

export function icon(name, size = 22) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] ?? paths.route}</svg>`;
}

const road = "#35434a";
const grass = "#dce9d6";
const cream = "#f6efe2";
const orange = "#f1af59";
const teal = "#24725d";
const car = (x, y, color, angle = 0) => `<g transform="translate(${x} ${y}) rotate(${angle})"><rect x="-13" y="-22" width="26" height="44" rx="8" fill="${color}" stroke="#172724" stroke-width="2"/><path d="M-9-10h18v8H-9zm1 15H8v7H-8z" fill="#edf5f4" opacity=".85"/></g>`;
const circleSign = (body) => `<circle cx="180" cy="90" r="61" fill="#fffdf5" stroke="#c9323d" stroke-width="10"/>${body}`;
const crossing = `<path d="M0 64h360v90H0zM133 0h94v184h-94z" fill="${road}"/><path d="M0 109h122m116 0h122m-180 48v27m0-184v53" stroke="#f1efed" stroke-width="3" stroke-dasharray="11 8"/>`;
const strip = `<path d="M0 31h360v122H0z" fill="${road}"/><path d="M0 43h360m0 98H0" stroke="#f1efed" stroke-width="2"/>`;
const stroke = (d, color = "#fffdf5", width = 5) => `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const label = (x, y, word, fill = "#142d23", size = 18) =>
  `<text x="${x}" y="${y}" fill="${fill}" text-anchor="middle" font-size="${size}" font-weight="800" font-family="system-ui,sans-serif">${word}</text>`;

const diagrams = {
  alto: ["Una señal octagonal roja junto a una línea blanca transversal.", `<path d="M52 124h256v60H52z" fill="${road}"/>${stroke("M94 155h172")}<path d="M180 108v40" stroke="#485950" stroke-width="5"/><path d="m154 29 52 0 25 25v49l-25 25h-52l-25-25V54z" fill="#b92936" stroke="#fffdf5" stroke-width="4"/>${label(180,87,"ALTO","#fffdf5",24)}`],
  ceda: ["Una señal triangular invertida de borde rojo.", `<path d="M180 120v46" stroke="#485950" stroke-width="5"/><path d="M115 46h130l-65 103z" fill="#fffdf5" stroke="#c9323d" stroke-width="10" stroke-linejoin="round"/>${label(180,87,"CEDA","#953239",20)}`],
  preventiva: ["Señal de advertencia amarilla con símbolo negro de curva.", `<rect x="126" y="38" width="108" height="108" rx="10" transform="rotate(45 180 92)" fill="#f8ce61" stroke="#262d22" stroke-width="4"/>${stroke("M163 120V91c0-22 10-29 38-29m-13-12 15 12-15 12","#231f20",7)}`],
  reglamentaria: ["Ejemplo de señal reglamentaria circular con aro rojo.", circleSign(label(180,99,"50","#242b24",45))],
  informativa: ["Ejemplo esquemático de señal verde de orientación con una flecha.", `<rect x="60" y="38" width="240" height="108" rx="10" fill="#236c49" stroke="#fffdf5" stroke-width="4"/>${label(151,99,"Destino","#fffdf5",22)}${stroke("M220 90h47m-12-12 12 12-12 12")}`],
  temporal: ["Conos anaranjados sobre una vía delimitan un área de trabajos.", `${strip}${[85,153,226,290].map((x,i)=>`<g transform="translate(${x} ${67 + i * 16})"><path d="m-13 17 13-38 13 38z" fill="#f08236"/><path d="M-6-1H6l3 7H-9z" fill="#fff3d9"/><path d="M-17 17h34v4h-34z" fill="#f4ad71"/></g>`).join("")}`],
  barrera: ["Dos sentidos de circulación separados por una línea continua amarilla.", `${strip}${stroke("M0 92h360","#f7cb5c",5)}${car(107,65,orange,90)}${car(255,118,"#8acbc0",-90)}`],
  semaforo: ["Semáforo vertical con la luz roja superior encendida.", `<rect x="149" y="21" width="62" height="141" rx="17" fill="#243034"/><circle cx="180" cy="49" r="16" fill="#ec5659"/><circle cx="180" cy="91" r="16" fill="#6f6241"/><circle cx="180" cy="132" r="16" fill="#3d5852"/>`],
  sentido: ["Disco rojo con una barra blanca horizontal, señal de entrada prohibida.", `<circle cx="180" cy="92" r="59" fill="#c9323d" stroke="#fffdf5" stroke-width="5"/><rect x="140" y="83" width="80" height="18" rx="4" fill="#fffdf5"/>`],
  derecha: ["Vista de dos vehículos que se acercan al mismo cruce por vías perpendiculares.", `${crossing}${car(199,157,orange,0)}${car(280,87,"#8acbc0",-90)}`],
  rotonda: ["Un carro va a ingresar y otro circula por el anillo de la rotonda.", `<path d="M0 71h360v54H0zM153 0h54v184h-54z" fill="${road}"/><circle cx="180" cy="92" r="72" fill="${road}"/><circle cx="180" cy="92" r="39" fill="#a8c99a" stroke="#f5efdf" stroke-width="2"/><circle cx="180" cy="92" r="55" fill="none" stroke="#f3efea" stroke-opacity=".7" stroke-dasharray="5 8"/>${car(135,52,"#8acbc0",47)}${car(291,108,orange,-90)}`],
  peatones: ["Paso peatonal marcado con barras blancas y un vehículo cerca de él.", `${strip}${[49,66,83,100,117,134].map(y=>`<rect x="157" y="${y}" width="46" height="9" rx="1" fill="#fbfbef"/>`).join("")}${car(100,109,orange,90)}`],
  carril: ["Dos carriles en el mismo sentido y un vehículo al lado del punto ciego.", `${strip}<path d="M0 92h360" stroke="#f0eae0" stroke-width="3" stroke-dasharray="14 10"/>${car(166,119,orange,90)}${car(116,65,"#8acbc0",90)}`],
  cinturon: ["Esquema de un cinturón de tres puntos pasando por el hombro y la cadera.", `<rect x="125" y="37" width="110" height="124" rx="24" fill="#b3c9bc"/><circle cx="180" cy="58" r="22" fill="#f8c991"/><path d="M139 150v-22c0-25 16-44 41-44s41 19 41 44v22z" fill="${teal}"/>${stroke("M148 85l61 61m-60-6 60 6",cream,9)}<rect x="201" y="136" width="15" height="16" rx="3" fill="#943b3e"/>`],
  distancia: ["Dos vehículos circulan en el mismo carril con una separación visible.", `${strip}<path d="M0 83h360" stroke="#f0eae0" stroke-width="3" stroke-dasharray="14 10"/>${car(72,111,orange,90)}${car(290,111,"#8acbc0",90)}${stroke("M113 111h137m-126-8-11 8 11 8m115-16 11 8-11 8","#f5c56f",3)}`],
  llanta: ["Corte esquemático de la banda de una llanta con canales visibles.", `<rect x="102" y="21" width="156" height="142" rx="57" fill="#273332"/><path d="M135 34v117m31-126v135m28-135v135m31-126v117" stroke="#65837b" stroke-width="7" stroke-dasharray="14 6"/><path d="M111 63h138m-142 36h146m-143 34h140" stroke="#718680" stroke-width="4" opacity=".65"/>`],
  espejo: ["Carro visto desde arriba y dos áreas laterales de observación esquematizadas.", `<path d="m152 77-101 70 8 24 95-51m55-43 102 70-8 24-95-51" fill="#80bfa7" opacity=".75"/>${car(180,96,orange,0)}<rect x="147" y="75" width="12" height="8" rx="3" fill="#394c47"/><rect x="201" y="75" width="12" height="8" rx="3" fill="#394c47"/>`],
  casco: ["Vista lateral esquemática de un casco integral abrochado.", `<path d="M122 132c-23-43-3-93 43-105 47-12 79 20 92 54l-6 54-53 20h-55z" fill="${teal}" stroke="#1f302a" stroke-width="4"/><path d="M171 60c32-9 58-1 74 17l-13 29h-52c-18-10-22-30-9-46z" fill="#9cd0d2"/><path d="m173 146 8 22h16l7-19" fill="none" stroke="#212924" stroke-width="6"/>`],
  luz: ["Dos luces ámbar encendidas, vistas en la parte trasera de un vehículo detenido.", `<path d="m90 125 17-55a18 18 0 0 1 17-12h112a18 18 0 0 1 17 12l17 55v32H90z" fill="#47665d"/><path d="m121 71-11 35h140l-11-35z" fill="#b4d0c9"/><rect x="102" y="119" width="36" height="13" rx="4" fill="#ffd471"/><rect x="222" y="119" width="36" height="13" rx="4" fill="#ffd471"/>${stroke("M77 111l-10-8m9 25H61m222-17 10-8m-9 25h15","#b05d32",4)}`],
};

export const DIAGRAM_NAMES = Object.keys(diagrams);

export function diagram(name) {
  const [description, body] = diagrams[name] ?? diagrams.alto;
  return `<svg class="diagram" role="img" aria-label="${description}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 184"><rect width="360" height="184" fill="${grass}"/>${body}</svg>`;
}
