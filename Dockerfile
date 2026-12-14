FROM nginx:1.27-alpine
# Endereço do CRM da Fonil: preencher nas variáveis de ambiente do EasyPanel, nunca aqui
ENV WEBHOOK_FONIL_URL="" NGINX_ENVSUBST_FILTER="^WEBHOOK_"
COPY nginx.conf /etc/nginx/templates/default.conf.template
# Confere a configuração durante a montagem: se houver erro, a versão atual continua no ar
RUN /docker-entrypoint.d/20-envsubst-on-templates.sh && nginx -t
COPY index.html style.css script.js quiz.css quiz.js /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
EXPOSE 80
