# المرحلة الأولى: البناء (كما هي)
FROM node:20-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build --configuration=production

# المرحلة الثانية: التشغيل
FROM nginx:stable-alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build-stage /app/dist/*/browser/ /usr/share/nginx/html/

# --- التعديل السحري الجديد ---
# هنغير اسم الملف عشان Nginx يشوفه كصفحة رئيسية
RUN mv /usr/share/nginx/html/index.csr.html /usr/share/nginx/html/index.html

RUN chmod -R 755 /usr/share/nginx/html

RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]