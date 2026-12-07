import "dotenv/config";
import express from "express";
import { fileURLToPath } from "node:url";
import { responder } from "./preguntar.js";

const app = express();
const PUERTO = Number(process.env.PORT) || 3000;

// Límite de caracteres por pregunta.
const MAX_CARACTERES = 500;

// Memoria: cuántos mensajes anteriores se tienen en cuenta y su tamaño máximo
const MAX_HISTORIAL = 6;
const MAX_CARACTERES_MENSAJE = 2000;

// Deja solo mensajes válidos del historial que envía el navegador
function limpiarHistorial(historial) {
  if (!Array.isArray(historial)) return [];
  return historial
    .filter((m) => (m?.rol === "usuario" || m?.rol === "bot") && typeof m.texto === "string")
    .slice(-MAX_HISTORIAL)
    .map((m) => ({ rol: m.rol, texto: m.texto.slice(0, MAX_CARACTERES_MENSAJE) }));
}

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json());

// Interfaz web del chat 
app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));

// Comprobar que el servidor está funcionando
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok" });
});

// Recibe una pregunta y devuelve la respuesta del chatbot con sus fuentes

app.post("/api/preguntar", async (req, res) => {
  const pregunta = req.body?.pregunta;

  // Validar la pregunta antes de gastar una consulta a Gemini
  if (typeof pregunta !== "string" || pregunta.trim() === "") {
    return res.status(400).json({ error: "Debes enviar una pregunta." });
  }
  if (pregunta.length > MAX_CARACTERES) {
    return res
      .status(400)
      .json({ error: `La pregunta no puede superar los ${MAX_CARACTERES} caracteres.` });
  }

  const historial = limpiarHistorial(req.body.historial);
  const resultado = await responder(pregunta.trim(), historial);
  res.json(resultado);
});

// Rutas que no existen
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada." });
});

// Errores inesperados (Chroma apagado, Gemini saturado, etc.)

app.use((error, req, res, next) => {
  console.error("Error al procesar la petición:", error.message);
  res.status(500).json({ error: "No se pudo procesar la pregunta. Intenta de nuevo más tarde." });
});

app.listen(PUERTO, (error) => {
  if (error) {
    // Lo más común: otro servidor ya está usando el puerto
    console.error(
      error.code === "EADDRINUSE"
        ? `El puerto ${PUERTO} ya está en uso.`
        : `No se pudo iniciar el servidor: ${error.message}`
    );
    process.exit(1);
  }
  console.log(`Servidor de PoliChat en http://localhost:${PUERTO}`);
});
