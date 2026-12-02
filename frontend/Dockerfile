FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# proxy /api and /uploads to backend
RUN printf 'server {\n  listen 80;\n  root /usr/share/nginx/html;\n  location / { try_files $uri $uri/ /index.html; }\n  location /api/ { proxy_pass http://backend:4000; }\n  location /uploads/ { proxy_pass http://backend:4000; }\n}\n' > /etc/nginx/conf.d/default.conf
EXPOSE 80
