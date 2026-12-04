# MOEM Finance

Registro de gastos e ingresos para Masai Estanga. La app se llama **MOEM Finance**. La interfaz está en inglés o en español: la primera vez pregunta, toma el idioma del teléfono y, si no es ninguno de los dos, usa español. Se cambia en Ajustes. Cada movimiento puede llevar la foto del recibo, ticket o captura (Zelle, banco). Los datos viven en el teléfono: no hay cuenta ni servidor.

Arriba hay un interruptor grande **Personal** (azul) o **Business / Negocio** (verde). Cada movimiento es de un solo lado. En el lado de negocio también eliges la unidad: **Handyman (Moem Fix Pro / Angi)** o **TikTok Agency**. Se pueden renombrar o agregar otras. El lado elegido se recuerda. En Análisis, **Comparar** pone los dos lados juntos. Moneda USD. Fechas en `America/New_York`, por ejemplo `28 nov 2026` o `Nov 28, 2026`.

El sitio público va en [https://masai2001.github.io/moem-finance/](https://masai2001.github.io/moem-finance/). Por eso Vite usa `base: '/moem-finance/'`. El manifiesto, el service worker y los iconos salen bajo esa ruta.

## Correr en local

Hace falta Node 20 o más nuevo.

```bash
npm install
npm run dev
```

Abre [http://127.0.0.1:43123/moem-finance/](http://127.0.0.1:43123/moem-finance/). La primera vez el script copia el lector de comprobantes (unos 15 MB) a `public/`.

## Construir

```bash
npm run build
npm run preview
```

`dist/` es un sitio estático pensado para publicarse en `/moem-finance/` de un dominio. No abras `index.html` como archivo: el navegador bloquea la base de datos y el modo sin conexión.

## Publicar en GitHub Pages

El repositorio debe llamarse `moem-finance` y ser público, en la cuenta `Masai2001`.

1. Crea el repo vacío: [github.com/new](https://github.com/new) → nombre `moem-finance`, público, sin README.
2. En el repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Sube esta rama `main` a `https://github.com/Masai2001/moem-finance.git`.
4. El workflow `.github/workflows/pages.yml` instala, construye y publica `dist/`.

La URL queda [https://masai2001.github.io/moem-finance/](https://masai2001.github.io/moem-finance/).

## Instalar en el teléfono

Android (Chrome, incluido el Samsung):

1. Abre la URL del sitio.
2. Menú de Chrome → **Instalar aplicación** o **Agregar a pantalla principal**.
3. Si el navegador ofrece instalar, en Más también aparece **Instalar MOEM Finance**.

iPhone o iPad (Safari):

1. Abre el sitio en Safari.
2. Botón **Compartir** → **Agregar a inicio**.
3. Ábrela desde el icono. La cámara usa el selector de fotos del sistema, que funciona en Safari.

## Registrar con foto

1. Toca **+**.
2. **Tomar foto** abre la cámara. **Subir captura** abre la galería (recibo, ticket o pantalla de Zelle). Puedes agregar hasta 8.
3. MOEM Finance lee el texto en el teléfono e intenta llenar monto, comercio y fecha. Revísalo: la lectura se equivoca con fotos borrosas, tickets arrugados o capturas con mucho fondo.
4. Elige gasto o ingreso, unidad y categoría. Si el comercio ya se conoce (Home Depot, Publix, Wawa…), la categoría viene sugerida. Si la cambias, la próxima vez se recuerda.
5. Guardar sin foto es posible. Queda marcado **Sin comprobante**. En inicio hay un conteo para filtrarlos.

## Ver el análisis

En **Análisis** elige Día, Semana, Mes o Rango, y la unidad. Ahí están ingresos, gastos, balance, comparación con el periodo anterior, resultado de cada negocio (ingresos menos gastos), categorías, tendencia y los comercios que más se repiten. En el mes también aparecen los últimos 6 meses.

**Informe PDF** abre una vista para imprimir o guardar como PDF. **Exportar CSV** baja la tabla del periodo.

**Presupuesto** pone un tope opcional por categoría.

## Respaldo

Más → **Respaldo** → **Exportar respaldo**. El archivo se llama `moem-finance-backup-AAAA-MM-DD.zip` y trae movimientos, reglas, unidades y fotos. En el iPhone se comparte para guardarlo en Archivos. **Importar respaldo** reemplaza todo lo que hay en ese teléfono.

Sin ese ZIP, borrar la app o los datos del navegador borra la contabilidad. El modo privado del navegador también puede vaciarla.

## Datos de ejemplo

En la pantalla vacía, o en Más, el botón **Cargar datos de ejemplo** agrega movimientos ficticios. No sustituye lo que ya registraste. Si lo pulsas otra vez, solo reemplaza los ejemplos anteriores.

## Límites

- La lectura del comprobante (Tesseract, inglés) es una ayuda. Confirma el monto antes de guardar.
- No hay sincronización entre teléfonos. El respaldo ZIP es la copia.
- La app pesa unos 15 MB instalada porque el lector va incluido y funciona sin red después de instalarla.
- Las fotos muy grandes se comprimen. HEIC que el navegador no pueda abrir hay que exportarlo como JPG.

## Después

Las escrituras pasan por `src/lib/db.ts` y quedan anotadas en la tabla `changes` de IndexedDB. Un backend futuro puede leer esa cola. La interfaz no habla con la red.
