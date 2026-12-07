# Tutor_Virtual_PoliChat
PoliChat es un tutor virtual basado en inteligencia artificial que orienta a los estudiantes del Politécnico Grancolombiano en el desarrollo de su trabajo de grado, respondiendo sus dudas exclusivamente a partir de la documentación oficial de la institución.

## ¿Cómo funciona?

PoliChat usa la técnica **RAG** (generación aumentada por recuperación):

1. Los PDFs de la carpeta `docs/` se dividen en fragmentos.
2. Cada fragmento se convierte en un vector con Gemini y se guarda en **Chroma** (base de datos vectorial).
3. Cuando el estudiante pregunta, se buscan los fragmentos más parecidos a la pregunta.
4. Gemini redacta la respuesta usando solo esos fragmentos y cita el documento y la página.

**Tecnologías:** Node.js, Express, LangChain, Google Gemini, ChromaDB, Docker.

## Ejecutar con Docker (recomendado)

### Requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y abierto.
- Una clave gratuita de Gemini (API key). Ver el paso 2.

### Pasos

1. Descarga el proyecto:

   
   git clone https://github.com/AlejoSys/Tutor_Virtual_PoliChat.git
   cd Tutor_Virtual_PoliChat


2. Consigue tu clave de Gemini (API key):

   1. Entra a [aistudio.google.com/apikey](https://aistudio.google.com/apikey) con una cuenta de Google.
   2. Haz clic en **Create API key** (Crear clave de API).
   3. Copia la clave que aparece 

3. Crea el archivo `.env` y pon la clave:

   En la carpeta del proyecto, copia la plantilla:

   
   copy .env.example .env
   

   (En Mac o Linux: `cp .env.example .env`)

   Abre el archivo `.env` con cualquier editor de texto (Bloc de notas, VS Code) y en la línea `GOOGLE_API_KEY` reemplaza `pon_aqui_tu_clave` por tu clave. Debe quedar así, sin comillas ni espacios:

   
   GOOGLE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   

   Guarda el archivo. Las demás líneas se dejan como están.

  

4. Arranca PoliChat:

   docker compose up --build
   

   La primera vez tarda unos minutos. Cuando aparezca `Servidor de PoliChat en http://localhost:3000`, abre **http://localhost:3000** en el navegador.

Para apagarlo: `Ctrl + C` en la terminal, o `docker compose down`.

## Ejecutar sin Docker (desarrollo)

Requisitos: Node.js 20 o superior y Python 3.12 con `chromadb` instalado (`py -3.12 -m pip install chromadb`).

```
npm install
copy .env.example .env      (y pon tu clave de Gemini, como en el paso 3 de arriba)
npm run chroma              (en una terminal, se deja abierta)
npm run base                (en otra terminal: carga los PDFs)
npm run servidor            (arranca la web en http://localhost:3000)


### Scripts disponibles

| Comando | Qué hace |
|---|---|
| `npm run chroma` | Arranca la base de datos vectorial |
| `npm run gemini` | Prueba la conexión con Gemini |
| `npm run base` | Carga los PDFs de `docs/` en Chroma |
| `npm run preguntar` | Hace una pregunta de prueba desde la terminal |
| `npm run servidor` | Arranca la API y la interfaz web |

## Estructura del proyecto

```
docs/                  PDFs con la documentación oficial
public/                Interfaz web del chat (HTML, CSS, JS)
src/
  cargar-pdf.js        Lee los PDFs y los divide en fragmentos
  base-vectorial.js    Guarda los fragmentos en Chroma
  preguntar.js         Busca fragmentos y genera la respuesta con Gemini
  servidor.js          API con Express y servidor de la interfaz
  Prueba-Gemini.js     Prueba de conexión con Gemini
Dockerfile             Imagen de la aplicación
docker-compose.yml     Arranca Chroma y la aplicación juntos
```

