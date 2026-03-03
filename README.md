<div align="center">
  <a href="https://angular.io/" target="blank"><img src="https://angular.io/assets/images/logos/angular/angular.svg" width="320" height="280" alt="Angular Logo" /></a>
</div>
<div>

<h1 align="center"> Template de desarrollo Angular 17 para módulos Banmedica</h1>

Template de directrices para la estandarización de un
proyecto con lazy loading.


El objetivo es que los desarrolladores puedan seguir la estructura
conformada por este proyecto tanto como su archivo README y estructuras de carpeta
estándar, con el motivo de mejorar y facilitar los tiempos de desarrollo y despliegue
en cada uno de los proyectos. Este proyecto posee todas las librerías necesarias para
desarrollar un módulo para el nuevo portal de Banmedica, asi como el archivo Dockerfile,
configuración de Tag Manager y componentes y servicio para la obtención de textos
y tooltips dinámicos.


> <h3 style="color: white; text-underline: none;"><a href="https://v17.angular.io/docs">Angular 17</a></h3>
> <h3 style="color: white; text-underline: none;"><a href="https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-2.html">Typescript 5.2.0</a></h3>
> <h3 style="color: white; text-underline: none;"><a href="https://hub.docker.com/layers/library/node/20.9.0-alpine/images/sha256-d18f4d9889b217d3fab280cc52fbe1d4caa0e1d2134c6bab901a8b7393dd5f53?context=explore">Node 20.9.0 en Docker</a></h3>

> Lista de compatibilidad entre angular, node y typescript:
> https://angular.dev/reference/versions


## Comenzando

A continuación se listarán todos los puntos necesarios para comenzar a desarrollar con el proyecto actual desde su fase de instalación hasta levantar un ambiente local de desarrollo sin problemas, se incluirán instrucciones de ejecución de comandos, testing, reglas y contexto de como esta estructurado el proyecto incluyendo su estructura de carpetas junto con su descripción.

## Prerrequisitos

1. Node js
    * https://nodejs.org/es/download/
2. Angular CLI
    * https://cli.angular.io/
3. Docker (opcional)
    * https://docs.docker.com/get-docker/


## Clonación

No es recomendable que clones este proyecto para evitar que subas tus cambios a este repositorio por error. Te que lo descargues como archivo .zip


## Instalación

```bash
$ npm install
```

## Docker

```bash
$ docker build -t example .
$ docker run example -p 4200:4200
```

## Configuración (Paso a Paso)

Para establecer una separación de responsabilidades, todas las configuraciones pertenecientes al proyecto 
a desplegar corresponden al _angular.json_, mientras que los comandos de despliegue corresponden al package.json.

Las configuraciones que debes cambiar en tu proyecto son:
- **_angular.json_**:
  - Versión
  - outputPath
  - Los diferentes _browserTarget_ que deben ser renombrados a tu proyecto.
  - Los diferentes _devServerTarget_ que deben ser renombrados a tu proyecto.
  - El _defaultProject_ que debe ser renombrado a tu proyecto.
  - Bajo _projects --> "NOMBRE_PROYECTO" --> architect --> build --> configurations_.
Aquí se denbe editar más que nada el _baseHref_.

- **_package.json_**: Se debe renombrar el name y la versión.

## Desarrollo

Para poder visualizarla el módulo debe configurar una entrada en el menú del sitio privado de Banmédica,  apuntando a `http://localhost:4200/` 
Luego para poder ver el módulo funcionando se debe acceder al sitio privado de Banmédica y seleccionar en el menú una opción que apunte a localhost.
Adicionalmente se debe levantar el proyecto de manera local, con algunos de estos comandos:


```bash
$ npm run serve-b  #Levanta el módulo local con los estilos de Banmédica utilizando el eviroment por defecto.
$ npm run serve-t  #Levanta el módulo local con los estilos de Vida Tres utilizando el eviroment por defecto.
```

## Lazy Loading

La estrategia de resolución de módulos es [lazy loading](https://angular.io/guide/lazy-loading-ngmodules), para mejorar la perfomance de la aplicación. \
Un ejemplo de implementación puede ser:

```bash
$ ng g m nombre_modulo --module app --routing true --route ruta_modulo
```
- _nombre_modulo_ indica el directorio, nombre del módulo y nombre del componente.
- _ruta_modulo_ indica la ruta que se asignará en el rounting principal de la aplicación.

## Pruebas

Las pruebas son necesarias para la construcción de nuevas funcionalidades dentro del proyecto, estas pruebas están ligadas a un ciclo de vida de CI/CD que se ejecutará al subir un nuevo cambio en las ramas, se aconseja ejecutar pruebas unitarias o de integración antes de subir una nueva funcionalidad al respositorio, esto es importante para evitar posibles errores en el futuro.

## Unitarias

Ejecutar `ng test` para ejecutar las pruebas de la unidad a través de [karma](https://karma-runner.github.io).

```bash
$ ng test
```

## e2e

Ejecuta `ng e2e` para ejecutar las pruebas de extremo a extremo a través de [Protractor](http://www.protractortest.org/).

```bash
$ ng e2e
```


## Compilación

La compilación del proyecto va a depender de la isapre y el ambiente para el cual se quiere compilar.

```bash
$ npm run build-dev-b  #Compila la aplicación con los estilos de Banmédica, apuntando al ambiente de Desarrollo.
$ npm run build-dev-t  #Compila la aplicación con los estilos de Vida Tres, apuntando al ambiente de Desarrollo.
$ npm run build-qa-b  #Compila la aplicación con los estilos de Banmédica, apuntando al ambiente de QA.
$ npm run build-qa-t  #Compila la aplicación con los estilos de Vida Tres, apuntando al ambiente de QA.
$ npm run build-b  #Compila la aplicación con los estilos de Banmédica, apuntando al ambiente de Producción.
$ npm run build-t  #Compila la aplicación con los estilos de Vida Tres, apuntando al ambiente de Producción.
```

## Deployment

El despliegue de esta aplicación está automatizado a través de GitHub Actions.
Cada etapa del deploy se realiza a través de un pipeline diferente:

Build de la aplicación;
Build y push de la imagen al Docker Registry;
Construcción del manifiesto Helm con la información del plan;
Actualización del repositorio de configuración con el nuevo manifiesto creado en la etapa anterior.
El repositorio cuenta con tres ramas: development, staging y production.

El pipeline se activa cuando se realiza un push en alguna de estas ramas. `development`, `staging` y `production`.

IMPORTANTE: El pipeline ignorará cualquier commit/push en ramas que no sean estas tres.
> Puedes encontrar más información en el Readme de [Estructura de Deploy](https://github.com/BanmedicaDocs/playbook/blob/main/content/resources/pipelines/nueva-estructura-de-deploy.md).

## Variables de Entorno
Las variables de entorno son utilizadas para almacenar los datos de configuración, que son recuperados por la aplicación en ejecución cuando se necesitan. En esta sección se deben listar las variables de entorno a utilizar.

> Lista y descripción de variables de entorno a utilizar (Ejemplo)
> - **DB_USER**
> - **DB_NAME**
> - **LOG_LEVEL**
> - **HTTP_TIMEOUT_MS**
> - **DB_TIMEOUT_MS**

> Las variables de entorno de la aplicación deben ser definidos en el archivo .github/helm/values.yml\
> Puedes encontrar más información en el documento [Uso de secretos y variables de entorno](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI/SitePages/uso-de-secrets.aspx).

## Logs

Los logs son archivos que registran de manera cronológica las acciones que realiza una aplicación o componente, pueden registrar cualquier actividad, como: Acciones de usuarios, Procesos automatizados, Inicios de sesión fallidos, Intentos fallidos, errores de invocaciones de servicios, trazabilidad de flujos del sistema, entre otros. Clasificaciones: “INFO", “DEBUG”, “WARNING”, “ERROR” y "CRITICAL”. En ambiente productivo se debe activar el nivel de log  “ERROR”.
Para más información dirirgirse al documento [Estructura y uso de Log's](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI/SitePages/estructura-y-uso-de-logs.aspx).

## Servicios

Se debe especificar las direcciones de los servicios internos utilizando el dominio completo svc.cluster.local. Los servicios dentro de un clúster pueden ser accesibles a través de sus nombres de servicio y puertos correspondientes.

> Puedes encontrar más información en el documento [Llamados entre Servicios de Kubernetes dentro del clúster](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI/SitePages/BP-llamados-servicios-cluster.aspx).

## Librerías compartidas Banmédica

Banmédica posee un repositorio de librerías compartidas, entre ellas están una para generación de PDF,
logs a nivel de api y utilitarios. El repositorios de librerías se encuentra en [Packages Github](https://github.com/orgs/banmedica-org/packages) y en esta sección deberás listar las librerías utilizadas.

> Lista de librerías compartidas a utilizar (Ejemplo)
> - **banmedica-libs-oracle**
> - **banmedica-libs-pdf**
> - **utilities-back**

## Versionado

Este proyecto utiliza Git y GitHub como herramientas de control de versiones para mantener un historial claro y organizado de los cambios realizados.

## Seguridad en GitHub

Este repositorio utiliza las herramientas de seguridad integradas de GitHub para garantizar la protección del código y los datos confidenciales.

### Herramientas de seguridad:

- **Dependabot:** Escanea dependencias en busca de vulnerabilidades conocidas.
- **Code Scanning:** Analziza código en busca de vulnerabilidades.
- **Secret Scanning:** Detecta secretos expuestos en el código.

## Contexto de la Aplicación
Aquí se debe proporcionar una descripción general del contexto de la aplicación, los problemas que resuelve y los beneficios que ofrece. Puedes incluir detalles sobre los sistemas externos con los que se integrará y cualquier requerimiento específico.

> **Nota:** Completa esta sección con la información relevante del contexto del proyecto.
> Puedes encontrar más información en el [Sitio Sharepoint Arquitectura](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI/SitePages/Documentacion.aspx).

## Diagrama de Contexto
El diagrama de contexto ilustra cómo la aplicación se relaciona con los actores externos, componentes de terceros, y otros elementos externos clave utilizando el Estándar C4. Es una vista esencial que ayuda a cualquier persona involucrada a entender el panorama general antes de entrar en detalles más específicos. Este diagrama debe ser parte del repositorio (GitHub) y debe quedar disponible en el [Sitio Sharepoint Arquitectura](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI/SitePages/Documentacion.aspx).

- **Formato Obligatorio:** [Formato del archivo, por ejemplo, `.png`, `.jpg` utilizando [Draw.io](draw.io).

> **Instrucciones:** Agrega aquí el diagrama de contexto de la aplicación (Modelo C4). Asegúrate de que muestra claramente los actores externos y sus interacciones.
>  Puedes encontrar más información en el [Sitio Sharepoint Arquitectura](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI/SitePages/Documentacion.aspx).

## Diagrama de Secuencia
El diagrama de secuencia proporciona una visión detallada de las interacciones entre los diferentes componentes de la aplicación para casos de uso específicos. Describe cómo los componentes internos del sistema se comunican y en qué orden para llevar a cabo tareas particulares. Esto no solo nos permite comprender el comportamiento de la aplicación, sino que también nos ayuda a identificar aspectos críticos. Este diagrama debe ser parte del repositorio (GitHub) y debe quedar disponible en el [Sitio Sharepoint Arquitectura](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI/SitePages/Documentacion.aspx).

- **Formato Oblogatorio:** [Formato del archivo sugerido, por ejemplo, `.png`, `.jpg` utilizando [Draw.io](draw.io).

> **Instrucciones:** Agrega aquí el diagrama de secuencia para al menos uno de los principales casos de uso de la aplicación.
>  Puedes encontrar más información en el [Sitio Sharepoint Arquitectura](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI/SitePages/Documentacion.aspx).

## Especificación de Swagger
Swagger se utiliza para documentar las API de la aplicación, especifícamente con el estándar OpenAPI 3.0. Aquí se debe indicar el enlace a la especificación de Swagger generada para el proyecto o incluir un archivo `swagger.yaml` que debe estar inbcluído en el repositorio. De esta manera se garantiza que la documentación esté siempre alineada con el código fuente, eliminando la necesidad de actualizarla manualmente ante cualquier cambio.

- **Instrucciones para generar la especificación:** [Breves instrucciones para que el equipo genere y actualice la especificación Swagger, si es necesario]
- **Ejemplo de uso:** Una vez generada, la especificación se puede visualizar y probar en plataformas como [Swagger UI](https://swagger.io/tools/swagger-ui/).

> **Instrucciones:** Agrega aquí un enlace o el archivo de la especificación Swagger de la API del proyecto.


## Estructura

```
|-- core
        |-- [+] guards
            |-- [+] auth.guard.ts
            |-- [+] guest.guard.ts
            |-- [+] admin.guard.ts

        |-- [+] services
            |-- [+] employer.service.ts
            |-- [+] logger.service.ts
            |-- [+] local-storage.service.ts

        |-- [+] interceptors
            |-- token.interceptor.ts
            |-- auth.interceptor.ts

        |-- [+] handlers
            |-- sentry.handler.ts

        |-- [+] exceptions
            |-- not-found.exception.ts
            |-- internal-server.exception.ts

    |-- modules
        |-- employers
            |-- [+] components
                |-- [+] employer-form.component.ts | html | css
                |-- [+] employer-card.component.ts | html | css
                |-- [+] employer-navbar.component.ts | html | css

            |-- [+] pages
                |-- [+] employer-create-page.component.ts | html | css
                |-- [+] employer-update-page.component.ts | html | css
                |-- [+] employer-list-page.component | html | css

            |-- employers-routing.module.ts
            |-- employers.module.ts

    |-- [+] shared
        |-- [+] components
            |-- [+] footer.component.ts | html | css
            |-- [+] header.component.ts | html | css
            |-- [+] jumbotron.component.ts | html | css
            |-- [+] navbar.component.ts | html | css

        |-- [+] pages
            |-- [+] wrapper-page.component.ts | html | css
            |-- [+] admin-page.component.ts | html | css
            |-- [+] not-found-page.component.ts | html | css
            |-- [+] internal-server-page.component.ts | html | css

        |-- [+] directives
            |-- custom.directive.ts

        |-- [+] pipes
            |-- capitalize.pipe.ts
            |-- upper.pipe.ts

        |-- [+] validators
            |-- confirm-password.validator.ts

        |-- [+] models
            |-- user.model.ts
            |-- employer.model.ts

        |-- [+] interfaces
            |-- user.interface.ts
            |-- employer.interface.ts

|-- app-routing.module.ts
|-- app.component.ts | html | css
|-- app.module.ts
```

## Otras consideraciones

Se solicita revisar y analizar la documentación realizada por el equipo de arquitectura en donde se encuentran mejores prácticas y documentos de apoyo para el desarrollo de aplicaciones y componentes bajo un estándar común.

> **Link de interés:** [Sitio Sharepoint Arquitectura](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI)

## Stay in touch

- Author - Arquitectura Banmédica
- Website - [Sitio Sharepoint Arquitectura](https://isaprebanmedica.sharepoint.com/sites/ArquitecturaTI)

\
Revisión y actualización por Seiza Ti.

* <a href="mailto:contacto@seiza-ti.cl">contacto@seiza-ti.cl</a>

<div align="center">
  <a href="http://seiza-ti.cl/" target="blank"><img src="https://seizaticl-my.sharepoint.com/personal/jsarmiento_seiza-ti_cl/Documents/public/SEIZA%20LOGO%2020130907.png" width="150" alt="Seiza-Ti" /></a>
</div>
