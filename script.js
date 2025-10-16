// Flujos por área: mismos que la primera demo, solo que el texto es legible por CSS
const steps = {
  tapizados: [
    { bot: "¡Hola! Soy el asistente de Subvenplus para Tapizados industriales. ¿Eres empresa o particular?", options: ["Empresa", "Particular"], key: "tipoCliente" },
    { bot: "¿Qué producto quieres tapizar?", options: ["Sofás", "Sillas", "Cabeceros", "Otro"], key: "producto" },
    { bot: "¿Volumen aproximado del pedido?", options: ["< 50 uds", "50–200 uds", "200–500 uds", "> 500 uds"], key: "volumen" },
    { bot: "¿Tipo de tejido aproximado?", options: ["Polipiel técnica", "Textil ignífugo", "Terciopelo", "Otro / a definir"], key: "tejido" },
    { bot: "¿Destino de uso?", options: ["Hogar", "Contract / hotelería", "Retail / Tienda", "Mixto"], key: "destino" },
    { bot: "¿Plazo objetivo de entrega?", options: ["< 30 días", "30–60 días", "60–90 días", "> 90 días"], key: "plazo" }
  ],
  colchones: [
    { bot: "Bienvenido al área de Colchones & Descanso. ¿Eres mayorista/distribuidor u OEM?", options: ["Mayorista / distribuidor", "Marca propia (OEM)", "Cliente final"], key: "perfil" },
    { bot: "¿Qué línea te interesa?", options: ["Espuma HR", "Muelles ensacados", "Híbrido", "Otra"], key: "linea" },
    { bot: "¿Volumen mensual estimado?", options: ["< 100 uds", "100–300 uds", "300–1000 uds", "> 1000 uds"], key: "volumen" },
    { bot: "¿Certificaciones requeridas?", options: ["OEKO-TEX", "Cert. ignífuga", "Sanitaria", "Sin requisito"], key: "certificaciones" },
    { bot: "¿Mercado destino?", options: ["España", "UE", "UK", "LatAm / Otro"], key: "mercado" },
    { bot: "¿Plazo objetivo de primera entrega?", options: ["< 30 días", "30–60 días", "60–90 días", "> 90 días"], key: "plazo" }
  ],
  mueble: [
    { bot: "Área de Mueble & Carpintería. ¿Qué tipología necesitas fabricar?", options: ["Mesas hostelería", "Armarios", "Mobiliario retail", "Proyecto a medida"], key: "tipologia" },
    { bot: "¿Material preferente?", options: ["Madera maciza", "DM lacado", "Melamina", "Mixto / a definir"], key: "material" },
    { bot: "¿Acabado?", options: ["Natural", "Barnizado", "Lacado", "A definir"], key: "acabado" },
    { bot: "¿Medidas o rango aproximado?", options: ["Pequeño", "Medio", "Grande", "Según plano"], key: "medidas" },
    { bot: "¿Volumen del lote?", options: ["< 25 uds", "25–100 uds", "100–300 uds", "> 300 uds"], key: "volumen" },
    { bot: "¿Plazo objetivo?", options: ["< 30 días", "30–60 días", "60–90 días", "> 90 días"], key: "plazo" }
  ]
};

const areaNames = {
  tapizados: "Tapizados industriales",
  colchones: "Colchones & Descanso",
  mueble: "Mueble & Carpintería"
};

let currentArea = null;
let index = 0;
let answers = {};

const areas = document.getElementById("areas");
const chatSection = document.getElementById("chat-section");
const chatWindow = document.getElementById("chatWindow");
const options = document.getElementById("options");
const contactForm = document.getElementById("contactForm");
const areaTitle = document.getElementById("areaTitle");
const backBtn = document.getElementById("backBtn");
const year = document.getElementById("year");

year.textContent = new Date().getFullYear();

areas.addEventListener("click", (e) => {
  const card = e.target.closest(".area-card");
  if(!card) return;
  startArea(card.dataset.area);
});

backBtn.addEventListener("click", () => {
  chatSection.classList.add("hidden");
  areas.scrollIntoView({behavior:"smooth", block:"start"});
  // reset
  chatWindow.innerHTML = "";
  options.innerHTML = "";
  contactForm.classList.add("hidden");
  currentArea = null; index = 0; answers = {};
  document.querySelector(".areas").classList.remove("hidden");
});

function startArea(area){
  currentArea = area;
  areaTitle.textContent = areaNames[area];
  document.querySelector(".areas").classList.add("hidden");
  chatSection.classList.remove("hidden");

  // Start chat
  chatWindow.innerHTML = "";
  options.innerHTML = "";
  contactForm.classList.add("hidden");
  index = 0; answers = {};
  pushBot(steps[area][0].bot);
  renderOptions(steps[area][0].options);
}

function pushBot(text){
  const el = document.createElement("div");
  el.className = "bubble bot";
  el.textContent = text;
  const wrap = document.createElement("div");
  wrap.style.display = "flex";
  wrap.style.justifyContent = "flex-start";
  wrap.appendChild(el);
  chatWindow.appendChild(wrap);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function pushUser(text){
  const el = document.createElement("div");
  el.className = "bubble user";
  el.textContent = text;
  const wrap = document.createElement("div");
  wrap.style.display = "flex";
  wrap.style.justifyContent = "flex-end";
  wrap.appendChild(el);
  chatWindow.appendChild(wrap);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function renderOptions(opts){
  options.innerHTML = "";
  opts.forEach(o => {
    const b = document.createElement("button");
    b.className = "opt";
    b.textContent = o;
    b.onclick = () => selectOption(o);
    options.appendChild(b);
  });
}

function selectOption(opt){
  const step = steps[currentArea][index];
  answers[step.key] = opt;
  pushUser(opt);

  index++;
  if(index < steps[currentArea].length){
    const next = steps[currentArea][index];
    setTimeout(() => {
      pushBot(next.bot);
      renderOptions(next.options);
    }, 250);
  } else {
    // end of guided steps
    options.innerHTML = "";
    setTimeout(() => {
      pushBot("Gracias. Para facilitar una propuesta, deja un contacto (nombre) y un email o teléfono. Puedes añadir notas (telas, medidas, OEM, etc.).");
      contactForm.classList.remove("hidden");
      // wire buttons
      document.getElementById("btnCSV").onclick = () => exportCSV();
      document.getElementById("btnCopy").onclick = () => copySummary();
    }, 250);
  }
}

function exportCSV(){
  const payload = collectLead();
  const headers = Object.keys(payload);
  const values = headers.map(h => String(payload[h]).replace(/\n/g, " "));
  const csv = [headers.join(","), values.join(",")].join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lead_${currentArea}_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function copySummary(){
  const payload = collectLead();
  const txt = JSON.stringify(payload, null, 2);
  navigator.clipboard.writeText(txt);
  alert("Resumen copiado al portapapeles ✅");
}

function collectLead(){
  const cName = document.getElementById("cName").value.trim();
  const cEmail = document.getElementById("cEmail").value.trim();
  const cPhone = document.getElementById("cPhone").value.trim();
  const cNotes = document.getElementById("cNotes").value.trim();
  return {
    area: currentArea,
    ...answers,
    contacto: cName,
    email: cEmail,
    telefono: cPhone,
    notas: cNotes
  };
}
