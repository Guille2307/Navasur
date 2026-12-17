const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const htmlUrl = process.env.HTML_URL || 'http://host.docker.internal:8000/';
const angularUrl = process.env.ANGULAR_URL || 'http://host.docker.internal:4200/';
const outputDir = process.env.ARTIFACT_DIR || '/work/tmp/e2e/home-comparison';
const viewport = {
  width: Number(process.env.VIEWPORT_WIDTH || 1440),
  height: Number(process.env.VIEWPORT_HEIGHT || 1100),
};

const sectionSelectors = {
  header: 'header',
  hero: '.hero, .home-hero',
  oils: '#aceites',
  origin: '#origen',
  nicoliva: '#nicoliva',
  moments: '#momentos',
  professional: '.professional',
  footer: 'footer',
  heroTitle: '.hero h1, .home-hero h1',
  heroCopy: '.hero > div, .home-hero-copy',
  heroImage: '.hero > img, .home-hero > img',
  oilsTitle: '#aceites > h2',
  oilsCollection: '#aceites .collection',
  oilsCards: '#aceites .cards',
  originCopy: '#origen > div:last-child',
  nicolivaImage: '#nicoliva > img',
  momentsTitle: '#momentos > h2',
  momentsCards: '#momentos .cards',
  professionalTitle: '.professional h2',
  footerLogo: 'footer .logo',
};

fs.mkdirSync(outputDir, { recursive: true });

async function waitForImages(page) {
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images).map((image) => {
        if (image.complete) return Promise.resolve();
        return new Promise((resolve) => {
          image.addEventListener('load', resolve, { once: true });
          image.addEventListener('error', resolve, { once: true });
        });
      }),
    );
  });
}

async function collectMetrics(page) {
  return page.evaluate((selectors) => {
    const result = {};
    for (const [name, selector] of Object.entries(selectors)) {
      const element = document.querySelector(selector);
      const box = element?.getBoundingClientRect();
      result[name] = box
        ? {
            x: Math.round(box.x),
            y: Math.round(box.y),
            width: Math.round(box.width),
            height: Math.round(box.height),
          }
        : null;
    }
    return result;
  }, sectionSelectors);
}

async function visit(browser, name, url) {
  const page = await browser.newPage({ viewport });
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  const response = await page.goto(url, { waitUntil: 'networkidle' });
  assert.ok(response, `${name}: no se recibió respuesta HTTP`);
  assert.equal(response.status(), 200, `${name}: respuesta HTTP inesperada`);
  await page.locator('img[loading="lazy"]').evaluateAll((images) => {
    images.forEach((image) => image.setAttribute('loading', 'eager'));
  });
  await waitForImages(page);

  const brokenImages = await page.locator('img').evaluateAll((images) =>
    images
      .filter((image) => image.naturalWidth === 0)
      .map((image) => image.getAttribute('src')),
  );
  assert.deepEqual(brokenImages, [], `${name}: hay imágenes rotas`);

  await page.screenshot({
    path: path.join(outputDir, `home-${name}-${viewport.width}.png`),
    fullPage: true,
  });

  const metrics = await collectMetrics(page);
  await page.close();
  return { name, url, metrics, consoleErrors, pageErrors };
}

async function verifyOriginRoute(browser, url) {
  const page = await browser.newPage({ viewport });
  try {
    await page.goto(new URL('/origen', url).toString(), { waitUntil: 'networkidle' });
    await page.locator('img[loading="lazy"]').evaluateAll((images) => {
      images.forEach((image) => image.setAttribute('loading', 'eager'));
    });
    await waitForImages(page);

    const originImage = page.locator('.origin-split img.origin-photo');
    assert.equal(await originImage.count(), 1, 'Origen: falta la imagen panorámica de los olivares');
    assert.match(
      await originImage.getAttribute('src'),
      /IMG_4295/,
      'Origen: la imagen panorámica no usa el recurso de Drive publicado en R2',
    );
    assert.ok(
      await originImage.evaluate((image) => image.complete && image.naturalWidth > 0),
      'Origen: la imagen panorámica no se ha cargado',
    );
    const imageGeometry = await originImage.evaluate((image) => ({
      objectFit: getComputedStyle(image).objectFit,
      naturalRatio: image.naturalWidth / image.naturalHeight,
      renderedRatio: image.clientWidth / image.clientHeight,
    }));
    assert.notEqual(imageGeometry.objectFit, 'cover', 'Origen: la panorámica vuelve a recortarse');
    assert.ok(
      Math.abs(imageGeometry.naturalRatio - imageGeometry.renderedRatio) < 0.05,
      'Origen: la panorámica no conserva su proporción natural',
    );
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const results = [
      await visit(browser, 'html', htmlUrl),
      await visit(browser, 'angular', angularUrl),
    ];
    await verifyOriginRoute(browser, angularUrl);

    const angularImageSources = results[1].name === 'angular'
      ? await (async () => {
          const page = await browser.newPage({ viewport });
          await page.goto(angularUrl, { waitUntil: 'networkidle' });
          const sources = await page.locator('img').evaluateAll((images) =>
            images.map((image) => image.getAttribute('src')),
          );
          await page.close();
          return sources;
        })()
      : [];

    assert.ok(angularImageSources.some((source) => source?.includes('IMG_4295')),
      'Angular: falta la panorámica de olivares de origen incorporada desde Drive');
    assert.ok(angularImageSources.some((source) => source?.includes('acero-recetas-32.jpg')),
      'Angular: falta la imagen horizontal de Recetas incorporada desde Drive');
    assert.ok(angularImageSources.some((source) => source?.includes('acero-momento-28.jpg')),
      'Angular: falta la imagen horizontal de Momentos incorporada desde Drive');
    assert.ok(angularImageSources.some((source) => source?.includes('bodegones-3-aceites-9.jpg')),
      'Angular: falta la imagen horizontal de Aceite y otras locuras incorporada desde Drive');

    const report = {
      generatedAt: new Date().toISOString(),
      viewport,
      results,
      screenshots: [
        `home-html-${viewport.width}.png`,
        `home-angular-${viewport.width}.png`,
      ],
    };
    fs.writeFileSync(path.join(outputDir, 'home-report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
