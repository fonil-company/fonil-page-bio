FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Confere a configuração durante a montagem: se houver erro, a versão atual continua no ar
RUN nginx -t
COPY index.html style.css script.js /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
EXPOSE 80
