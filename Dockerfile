# ---------- Stage 1: build the React (Vite) app ----------
FROM node:22-alpine AS build

WORKDIR /app

# Install dependencies first, so this layer is cached until package files change.
COPY package.json package-lock.json ./
RUN npm ci

ARG VITE_API_BASE_URL=http://localhost:8000
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY . .
RUN npm run build

# ---------- Stage 2: serve the built files with nginx ----------
FROM nginx:1.27-alpine

# Our config: serves dist/ and sends unknown paths to index.html (React Router).
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
# nginx:alpine already starts nginx in the foreground, no CMD needed.
