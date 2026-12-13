# ---- Stage 1: build React ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_SITE_URL
ARG SEO_PRODUCT_IDS
RUN npm run build

# ---- Stage 2: Nginx sajikan hasil build + proxy ke backend ----
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
