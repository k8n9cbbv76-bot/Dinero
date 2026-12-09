# Guía de despliegue y dominio

> Esta guía es para ti, el propietario. Son pasos que no puedo hacer yo porque requieren tus cuentas.
> Tiempo estimado: 30–45 minutos la primera vez. Coste: solo el dominio (≈10–15 €/año).

---

## Paso 1 · Elegir nombre y dominio (decisión D1)

Criterios: corto, fácil de dictar por teléfono, sin guiones, que transmita confianza y no te ate a un solo tema
(el portal cubre sueldo, impuestos, hipoteca y ahorro). Recomiendo **.es** (genera más confianza en España y Google
lo asocia al país); si también está libre el **.com**, cómpralo y redirígelo al .es.

No he podido comprobar si están libres (desde este entorno no tengo acceso a los registros de dominios).
Compruébalo en [dominios.es](https://www.dominios.es) (registro oficial de .es) o en Cloudflare Registrar.

| # | Nombre | Dominio | Comentario |
|---|---|---|---|
| 1 | **Cuentas Claras** | cuentasclaras.es | Expresión popular («las cuentas claras»): transmite confianza y honestidad. Mi favorito. |
| 2 | Calculadoras Claras | calculadorasclaras.es | Descriptivo; bueno para SEO, algo largo. |
| 3 | Calcula Claro | calculaclaro.es | Corto, verbo de acción. |
| 4 | El Calculista | elcalculista.es | Con personalidad, memorable. |
| 5 | Cálculo Exacto | calculoexacto.es | Refuerza el pilar de exactitud. |
| 6 | Números Claros | numerosclaros.es | Amplio, sirve para todos los temas. |
| 7 | Cuánto Cobro | cuantocobro.es | Muy buscable, pero centrado en sueldos. |
| 8 | Neto y Bruto | netoybruto.es | Muy temático (nómina). |
| 9 | Sueldo Claro | sueldoclaro.es | Temático (nómina). |
| 10 | Cuenta Clara | cuentaclara.es | Variante corta del n.º 1. |

**Importante:** comprueba también que el nombre no sea una marca registrada en la
[OEPM](https://consultas2.oepm.es/LocalizadorWeb/) en la clase 36 (servicios financieros) o 42 (software).

Cuando lo tengas, dímelo y cambio el nombre y la URL en `src/config/sitio.ts` (un minuto).

---

## Paso 2 · Crear la cuenta de Cloudflare (gratis)

1. Entra en <https://dash.cloudflare.com/sign-up> y crea una cuenta con tu correo.
2. Activa la verificación en dos pasos (Perfil → Autenticación).

## Paso 3 · Conectar el repositorio de GitHub con Cloudflare Pages

1. En el panel de Cloudflare: **Workers y Pages → Crear → Pages → Conectar con Git**.
2. Autoriza a Cloudflare a acceder a tu cuenta de GitHub y elige el repositorio **Dinero**.
3. Configuración de la compilación:
   - **Rama de producción:** `main`
   - **Framework preset:** Astro
   - **Comando de compilación:** `npm run build`
   - **Directorio de salida:** `dist`
   - **Variables de entorno:** añade `NODE_VERSION` = `22`
4. Pulsa **Guardar y desplegar**. En 1–2 minutos tendrás la web en `https://<nombre>.pages.dev`.

A partir de ahí, **cada vez que se actualice la rama `main` la web se publica sola**. Además, cada rama de trabajo
genera una «vista previa» con su propia dirección, para revisar los cambios antes de publicarlos.

> Mientras trabajo, mis cambios van a la rama `claude/wonderful-knuth-a3g4b6`. Para publicarlos hay que unirlos a
> `main` (una «pull request»). Te avisaré cuando haya algo listo para publicar y te diré cómo hacerlo con un clic.

## Paso 4 · Comprar y conectar el dominio

Opción más sencilla: compra el dominio **en el propio Cloudflare** (Registrar → Registrar dominios). Cloudflare lo
vende a precio de coste y la conexión es automática. Nota: Cloudflare Registrar no vende todos los dominios .es; si no
aparece, cómpralo en un registrador acreditado por dominios.es (p. ej. DonDominio, Arsys, IONOS) y en el paso 5
cambia los «servidores de nombres» del dominio por los que te indique Cloudflare.

## Paso 5 · Asignar el dominio a la web

1. En Cloudflare: **Workers y Pages → tu proyecto → Dominios personalizados → Configurar un dominio**.
2. Escribe tu dominio (p. ej. `cuentasclaras.es`) y sigue los pasos. Añade también `www.cuentasclaras.es`.
3. El certificado de seguridad (HTTPS) se genera solo en unos minutos.
4. Crea una regla de redirección para que `www` lleve al dominio sin `www` (Reglas → Redirecciones).

## Paso 6 · Dar de alta la web en Google Search Console

1. Entra en <https://search.google.com/search-console> y añade una propiedad de tipo **Dominio**.
2. Google te dará un registro TXT; añádelo en Cloudflare (DNS → Registros → Añadir registro → TXT).
3. Cuando esté verificada, envía el mapa del sitio: `https://<tu-dominio>/sitemap-index.xml`.

Search Console es gratis y es la herramienta para medir cuántas personas llegan desde Google y con qué búsquedas.

---

## Comprobaciones automáticas (ya configuradas)

Cada cambio que se sube a GitHub pasa por el robot de calidad (GitHub Actions, archivo
`.github/workflows/calidad.yml`): comprobación de tipos, linter, formato, tests del motor con cobertura mínima del
95 %, comprobación de enlaces, tests en navegador (móvil y escritorio, con accesibilidad) y Lighthouse (mínimo 95 en
móvil). Si algo falla, lo verás con una ✗ roja en GitHub y no conviene publicar.
