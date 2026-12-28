import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const theories = JSON.parse(await readFile('src/data/theory/theories.json', 'utf8'));
const site = JSON.parse(await readFile('content/site.json', 'utf8'));
const built = 'dist/app/browser';
const escapeHtml = (value) =>
	value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

async function readPage(route) {
	const html = await readFile(`${built}${route === '/' ? '' : route}/index.html`, 'utf8');
	assert.match(html, /<html\b[^>]*\blang="uk"/i, `${route}: Ukrainian HTML language`);
	return html;
}

function checkImage(html, route, image) {
	const tags = html.match(/<meta\b[^>]*>/g) ?? [];
	for (const key of ['og:image', 'twitter:image']) {
		assert.ok(
			tags.some((tag) => tag.includes(`="${key}"`) && tag.includes(`content="${site.siteUrl}${image}"`)),
			`${route}: expected ${key} to use ${image}`,
		);
	}
}

const short = await readPage('/theory/print/short');
const full = await readPage('/theory/print/full');
const theoryImage = site.pages['/theory'].image;
const pages = { '/': { image: site.image }, ...site.pages };
for (const [route, { image }] of Object.entries(pages)) {
	if (image && route !== '/profile') checkImage(await readPage(route), route, image);
}
for (const theory of theories) {
	const route = `/theory/${theory.slug}`;
	const html = await readPage(route);
	assert.ok(html.includes(escapeHtml(theory.title.ua)), `${route}: Ukrainian title not rendered`);
	assert.ok(html.includes(escapeHtml(theory.short.ua)), `${route}: Ukrainian summary not rendered`);
	assert.ok(html.includes(`${site.siteUrl}${route}`), `${route}: missing canonical address`);
	checkImage(html, route, theoryImage);
	assert.ok(short.includes(escapeHtml(theory.short.ua)), `${route}: missing from the short print`);
	for (const text of Object.values(theory.full.ua)) {
		assert.ok(full.includes(escapeHtml(text)), `${route}: missing text from the full print`);
	}
}

console.log(`Verified Ukrainian pages, share images and ${theories.length} prerendered lessons.`);
