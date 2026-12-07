# Imagen de la aplicación PoliChat (API + interfaz web)
FROM node:24-slim

WORKDIR /app

# Primero solo las dependencias, para que Docker las reutilice si no cambian
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Código, interfaz y documentos
COPY src ./src
COPY public ./public
COPY docs ./docs

EXPOSE 3000

CMD ["node", "src/servidor.js"]
