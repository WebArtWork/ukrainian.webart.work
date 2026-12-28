import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const theories = JSON.parse(await readFile('src/data/theory/theories.json', 'utf8'));
const site = JSON.parse(await readFile('content/site.json', 'utf8'));
const built = 'dist/app/browser';
const escapeHtml = (value) =>
	value
		.replaceAll('&', '&amp;')
		.replaceAll('\u00a0', '&nbsp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;');
const decodeHtml = (value) =>
	value
		.replaceAll('&nbsp;', '\u00a0')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&amp;', '&');

/** The value of one attribute of the only tag that has the given `name="value"` pair, or undefined. */
function readTag(html, tag, marker, attribute) {
	const tags = (html.match(new RegExp(`<${tag}\\b[^>]*>`, 'g')) ?? []).filter((item) => item.includes(marker));
	assert.ok(tags.length < 2, `more than one ${marker}`);
	const value = tags[0]?.match(new RegExp(`\\b${attribute}="([^"]*)"`))?.[1];
	return value === undefined ? undefined : decodeHtml(value);
}

/** Reads the tags in the head themselves: the page text and `og:url` hold the same words and address. */
function checkMetadata(html, route, theory) {
	const title = decodeHtml(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
	const description = theory.short.ua.replace(/\s+/g, ' ').slice(0, 180);
	assert.equal(readTag(html, 'link', 'rel="canonical"', 'href'), `${site.siteUrl}${route}/`, `${route}: canonical link`);
	assert.ok(title.startsWith(theory.title.ua), `${route}: Ukrainian <title>, got "${title}"`);
	for (const marker of ['property="og:title"', 'name="twitter:title"']) {
		assert.ok(readTag(html, 'meta', marker, 'content')?.startsWith(theory.title.ua), `${route}: Ukrainian ${marker}`);
	}
	for (const marker of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
		assert.equal(readTag(html, 'meta', marker, 'content')?.trim(), description.trim(), `${route}: Ukrainian ${marker}`);
	}
}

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
	checkMetadata(html, route, theory);
	checkImage(html, route, theoryImage);
	assert.ok(short.includes(escapeHtml(theory.short.ua)), `${route}: missing from the short print`);
	for (const text of Object.values(theory.full.ua)) {
		assert.ok(full.includes(escapeHtml(text)), `${route}: missing text from the full print`);
	}
}

console.log(`Verified Ukrainian pages, share images and ${theories.length} prerendered lessons.`);
