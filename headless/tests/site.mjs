import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { legacyRoutes, pageForSection } from '../../src/public/legacyRoutes.js';

const origin = 'http://127.0.0.1:4640';
const browser = await chromium.launch({ channel: 'chrome' });

async function checkRedirects() {
  for (const [path, section] of Object.entries(legacyRoutes)) {
    const response = await fetch(origin + path, { redirect: 'manual' });
    const target = section === 'gallery' ? '/what-we-buy' : '/' + pageForSection(section);
    assert.equal(response.status, 301, path);
    assert.equal(new URL(response.headers.get('location'), origin).href, origin + target, path);
  }
  console.log('Checked all ' + Object.keys(legacyRoutes).length + ' legacy redirects');
}

async function checkPage(width) {
  const mobile = width < 701;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 900 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(12000);

  async function checkSection(id) {
    await page.waitForURL(url => url.hash === '#' + id);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForFunction(id => {
      const top = document.getElementById(id)?.getBoundingClientRect().top;
      return top >= -2 && top <= 130;
    }, id);
  }

  async function follow(selector, id) {
    if (mobile && selector.startsWith('nav')) await page.locator('.menu-toggle').click();
    await page.locator(selector).click();
    if (id) await checkSection(id);
  }

  async function gallery() {
    await follow('footer a[href="/what-we-buy"]');
    await page.locator('.gallery-page').waitFor();
    await page.waitForLoadState('domcontentloaded');
  }

  async function checkLayout() {
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('iframe').count(), 0);
    assert.match(await page.locator('.footer-bottom').innerText(), /2027/);
    assert.ok(await page.evaluate(() => {
      const root = document.documentElement;
      const end = document.querySelector('footer').getBoundingClientRect().bottom + scrollY;
      return root.scrollWidth === root.clientWidth && Math.abs(root.scrollHeight - end) < 2;
    }), 'No horizontal overflow or gap below footer');
  }

  try {
    await page.goto(origin);
    await checkLayout();
    await follow('.hero__actions a[href="#request"]', 'request');
    for (const source of ['nav', 'footer']) {
      for (const id of ['rates', 'how-it-works', 'areas', ...(source === 'nav' ? ['request'] : [])]) {
        const selector = source + ' a[href$="#' + id + '"]';
        await follow(selector, id);
        await follow('footer a[href="#top"]', 'top');
        await gallery();
        await follow(selector, id);
      }
    }
    await gallery();
    await checkLayout();
    assert.equal(await page.locator('.gallery-card').count(), 10);
    if (!mobile) {
      assert.equal(await page.locator('footer .floating-whatsapp').evaluate(el => getComputedStyle(el).position), 'static');
    }
    await follow('footer a[href="#top"]', 'top');
    await follow('.gallery-card:nth-child(2) a', 'request');
    assert.equal(await page.locator('[name=material]').inputValue(), 'Iron & steel');
    await follow('.material-card--paper');
    assert.equal(await page.locator('[name=material]').inputValue(), 'Paper & cardboard');
    for (const path of ['/contact', '/about']) {
      await page.goto(origin + path);
      await checkSection('request');
      assert.ok((await page.locator('#pickup-form').boundingBox()).y < page.viewportSize().height);
    }
    // Capture the draft locally. No enquiry is sent to WhatsApp.
    let draft;
    await page.route('https://wa.me/**', route => {
      draft = new URL(route.request().url());
      return route.fulfill({ status: 204 });
    });
    await page.fill('[name=name]', 'Test');
    await page.fill('[name=area]', 'Kapra');
    await page.selectOption('[name=material]', 'Iron & steel');
    await page.fill('[name=phone]', '12');
    await page.click('.form-submit');
    assert.match(await page.locator('#form-status').textContent(), /10-digit/);
    await page.fill('[name=phone]', '0000000000');
    await page.click('.form-submit');
    assert.equal(draft?.pathname, '/919949778853');
    assert.match(draft.searchParams.get('text'), /Scrap: Iron & steel/);
    assert.deepEqual(errors, []);
    console.log('Navigation, layout and pickup passed at ' + width + 'px');
  } finally {
    await page.close();
  }
}

try {
  await Promise.all([checkRedirects(), checkPage(390), checkPage(1440)]);
} finally {
  await browser.close();
}
