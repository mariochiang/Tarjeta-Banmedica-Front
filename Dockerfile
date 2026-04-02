### STAGE 1: Build ###

FROM ghcr.io/banmedica-org/banmedica.node:stable as builder

ARG ARG_ANGULAR_BUILD=${BUILD_ENV}
ARG GITHUB_REPOSITORY_OWNER=${GITHUB_REPOSITORY_OWNER}
ARG GITHUB_TOKEN=${GITHUB_TOKEN}
ARG JFROG_TOKEN=${JFROG_TOKEN}

ENV TZ=America/Santiago

RUN apt-get update \
  && apt-get install -y tzdata git \
  && ln -snf /usr/share/zoneinfo/$TZ /etc/localtime \
  && echo $TZ > /etc/timezone \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /ng-app

COPY .npmrc ./
COPY . .

RUN npm install --fetch-retries=0 --retry=0 --before $(node -e "const d = new Date(); d.setUTCDate(d.getUTCDate() - 6); process.stdout.write(d.toISOString());") \
 && npm run ${ARG_ANGULAR_BUILD}

### STAGE 2: Setup ###
FROM ghcr.io/banmedica-org/banmedica.nginx:stable

COPY nginx/nginx.conf.tmpl /etc/nginx/conf.d/nginx.conf.tmpl

RUN set -x \
    && rm -rf /usr/share/nginx/html/* \
    && chmod go+w /etc/nginx/conf.d/default.conf \
    && mkdir -p /usr/share/nginx/html/consentimiento-front

RUN apk add --no-cache wget tar \
    && wget https://github.com/jwilder/dockerize/releases/download/v0.6.1/dockerize-alpine-linux-amd64-v0.6.1.tar.gz \
    && tar -C /usr/local/bin -xzvf dockerize-alpine-linux-amd64-v0.6.1.tar.gz \
    && rm dockerize-alpine-linux-amd64-v0.6.1.tar.gz

COPY --from=builder /ng-app/dist/consentimiento-front/browser /usr/share/nginx/html/consentimiento-front

RUN chmod -R 777 /var/log/nginx /var/cache/nginx /var/run \
    && chgrp -R 0 /etc/nginx \
    && chmod -R g+rwX /etc/nginx

EXPOSE 8080

CMD ["dockerize", "-template", "/etc/nginx/conf.d/nginx.conf.tmpl:/etc/nginx/conf.d/default.conf", "nginx", "-g", "daemon off;"]
