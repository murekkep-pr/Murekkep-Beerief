# Build Stage
FROM node:20-alpine AS build
WORKDIR /app

# Dependency layer caching
COPY package*.json ./
RUN npm install

# Build the application
COPY . .
# Not: VITE_API_BASE_URL gibi environment variable'ları .env dosyası üzerinden veya build-arg ile yönetebilirsiniz.
RUN npm run build

# Production Stage: Serve with Nginx
FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
