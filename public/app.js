const chat = document.getElementById("chat");
const bienvenida = document.getElementById("bienvenida");
const formulario = document.getElementById("formulario");
const campo = document.getElementById("pregunta");
const botonEnviar = document.getElementById("enviar");
const contador = document.getElementById("contador");
const estado = document.getElementById("estado");
const estadoTexto = document.getElementById("estado-texto");

let esperando = false;

// Memoria de la conversación: se envía al servidor con cada pregunta.
// Al recargar la página se empieza de cero.
const historial = [];

// Comprobar si el servidor responde
async function comprobarEstado() {
  try {
    const res = await fetch("/api/estado");
    if (!res.ok) throw new Error();
    estado.className = "estado ok";
    estadoTexto.textContent = "En línea";
  } catch {
    estado.className = "estado caido";
    estadoTexto.textContent = "Sin conexión";
  }
}

// Evita que el texto se interprete como HTML
function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

// Convierte el formato básico de Gemini (negritas, cursivas, listas) en HTML
function formatear(texto) {
  const lineas = escapar(texto).split("\n");
  let html = "";
  let enLista = false;

  for (const linea of lineas) {
    const item = linea.match(/^\s*[*-]\s+(.*)/);
    if (item) {
      if (!enLista) { html += "<ul>"; enLista = true; }
      html += `<li>${item[1]}</li>`;
      continue;
    }
    if (enLista) { html += "</ul>"; enLista = false; }
    if (linea.trim()) html += `<p>${linea}</p>`;
  }
  if (enLista) html += "</ul>";

  return html
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

function agregarMensaje(tipo, html) {
  bienvenida.hidden = true;
  const div = document.createElement("div");
  div.className = `mensaje ${tipo}`;
  div.innerHTML = html;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

function mostrarEscribiendo() {
  return agregarMensaje("bot escribiendo", "<span></span><span></span><span></span>");
}

async function enviar(pregunta) {
  pregunta = pregunta.trim();
  if (!pregunta || esperando) return;

  esperando = true;
  actualizarBoton();
  agregarMensaje("usuario", escapar(pregunta));
  campo.value = "";
  ajustarAltura();

  const indicador = mostrarEscribiendo();

  try {
    const res = await fetch("/api/preguntar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pregunta, historial }),
    });
    const datos = await res.json();
    indicador.remove();

    if (!res.ok) {
      agregarMensaje("error", escapar(datos.error || "Ocurrió un error."));
    } else {
      agregarMensaje("bot", formatear(datos.respuesta));
      // Solo se recuerdan las preguntas que tuvieron respuesta
      historial.push({ rol: "usuario", texto: pregunta }, { rol: "bot", texto: datos.respuesta });
    }
  } catch {
    indicador.remove();
    agregarMensaje("error", "No hay conexión con el servidor. Verifica que esté encendido.");
    comprobarEstado();
  } finally {
    esperando = false;
    actualizarBoton();
    campo.focus();
  }
}

function actualizarBoton() {
  botonEnviar.disabled = esperando || !campo.value.trim();
}

// La caja crece según el texto escrito
function ajustarAltura() {
  campo.style.height = "auto";
  campo.style.height = campo.scrollHeight + "px";
  contador.textContent = `${campo.value.length} / 500`;
}

formulario.addEventListener("submit", (e) => {
  e.preventDefault();
  enviar(campo.value);
});

// Enter envía, Shift + Enter hace salto de línea
campo.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    enviar(campo.value);
  }
});

campo.addEventListener("input", () => {
  ajustarAltura();
  actualizarBoton();
});

document.querySelectorAll(".sugerencia").forEach((boton) => {
  boton.addEventListener("click", () => enviar(boton.textContent));
});

actualizarBoton();
comprobarEstado();
campo.focus();
