### STAGE 1: Build ###

# We label our stage as 'builder'
#FROM node:22 as builder
FROM ghcr.io/banmedica-org/banmedica.node:stable as builder

ARG ARG_ANGULAR_BUILD=${BUILD_ENV}
ARG GITHUB_REPOSITORY_OWNER=${GITHUB_REPOSITORY_OWNER}
ARG GITHUB_TOKEN=${GITHUB_TOKEN}
ARG JFROG_TOKEN=${JFROG_TOKEN}

# Current version on package.json 18.2.6
ARG ANGULAR_CLI_VERSION=18.2.6

ENV TZ=America/Santiago

RUN apt-get update \
  && apt-get install -y tzdata git \
  && ln -snf /usr/share/zoneinfo/$TZ /etc/localtime \
  && echo $TZ > /etc/timezone \
  && npm install -g @angular/cli@${ANGULAR_CLI_VERSION} \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /ng-app

COPY .npmrc ./

COPY . .

# Use clean dependencies install (npm ci) instead full install (npm i)
RUN npm install --fetch-retries=0 --retry=0 --before $(node -e "const d = new Date(); d.setUTCDate(d.getUTCDate() - 6); process.stdout.write(d.toISOString());") \
 && npm run ${ARG_ANGULAR_BUILD}

### STAGE 2: Setup ###
#FROM nginx:1.26.2
FROM ghcr.io/banmedica-org/banmedica.nginx:stable

## Copy our nginx config template
COPY nginx/nginx.conf.tmpl /etc/nginx/conf.d/nginx.conf.tmpl

## Remove default nginx website, make default.conf writable by OpenShift's user
RUN set -x \
    && rm -rf /usr/share/nginx/html/* \
    && chmod go+w /etc/nginx/conf.d/default.conf \
    && mkdir -p /usr/share/nginx/html/projectobase

## From 'builder' stage copy over the artifacts in dist folder to default nginx public folder
COPY --from=builder /ng-app/dist/projectobase /usr/share/nginx/html/projectobase

RUN chmod -R 777 /var/log/nginx /var/cache/nginx /var/run \
    && chgrp -R 0 /etc/nginx \
    && chmod -R g+rwX /etc/nginx

EXPOSE 8080

#HEALTHCHECK --interval=5m --timeout=3s CMD curl --fail localhost:8080 -O /dev/null || exit 1
CMD ["dockerize", "-template", "/etc/nginx/conf.d/nginx.conf.tmpl:/etc/nginx/conf.d/default.conf", "nginx", "-g", "daemon off;"]