### STAGE 1: Build ###

FROM node:24-alpine as builder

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
FROM nginx:1.29.5-alpine-perl

## Copy our nginx config template
COPY nginx/nginx.conf.tmpl /etc/nginx/templates/default.conf.template

## Remove default nginx website, make default.conf writable by OpenShift's user
RUN set -x \
	&& rm -rf /usr/share/nginx/html/* \
	&& chmod go+w /etc/nginx/conf.d/default.conf && mkdir /usr/share/nginx/html/consentimiento-front
COPY --from=builder /ng-app/dist/consentimiento-front/browser /usr/share/nginx/html/consentimiento-front


ENV NGINX_PORT=8080
ENV NGINX_HOST=localhost
EXPOSE 8080
