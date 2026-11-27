# ==========================================
# ETAPA 1: COMPILAÇÃO DO REACT
# ==========================================
# Compila o frontend em uma etapa separada e publica os arquivos estáticos via Nginx.
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# Variável utilizada pelo Vite durante o build
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build
# ==========================================
# ETAPA 2: SERVIDOR NGINX
# ==========================================
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
