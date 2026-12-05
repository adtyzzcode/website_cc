FROM php:8.3-fpm-alpine
RUN apk add --no-cache nginx \
    && mkdir -p /var/www/frontend /var/www/backend /run/nginx

COPY frontend/ /var/www/frontend/
COPY backend/ /var/www/backend/
COPY nginx.conf /etc/nginx/http.d/default.conf

EXPOSE 80
CMD sh -c "php-fpm -D && nginx -g 'daemon off;'"