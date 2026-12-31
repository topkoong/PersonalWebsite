// What search engines and link previews get, before any JavaScript runs.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import express from 'express';
import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { addSamples } from '../src/database/seed.js';
import { samplePosts } from '../src/database/sampleData.js';
import { Post } from '../src/models/Post.js';
import { pageRoutes } from '../src/routes/pageRoutes.js';
import { summarize, toParagraphs } from '../src/seo/text.js';
import { app, mali, useTestDatabase } from './helpers.js';

const siteUrl = 'https://example.com';
let folder;
let site;

useTestDatabase();
beforeAll(async () => {
  // A stand-in for the built front end, so these tests don't need a build.
  folder = await mkdtemp(join(tmpdir(), 'site-'));
  await writeFile(
    join(folder, 'index.html'),
    '<head><meta name="description" content="old" /><title>Old</title></head><body><div id="root"></div></body>'
  );
  site = express().use(pageRoutes({ siteUrl }, folder));
});
afterAll(() => rm(folder, { recursive: true }));

const open = async (path, status = 200) => (await request(site).get(path).expect(status)).text;
const canonicalOf = html => html.match(/rel="canonical" href="([^"]*)"/)?.[1];
const structuredDataOf = html => JSON.parse(html.match(/ld\+json">(.*?)<\/script>/s)[1]);

test('a main page has its own title, description and address', async () => {
  const html = await open('/events/');
  expect(html).toContain('<title>Developer meetups, talks and workshops | Theeruttop</title>');
  expect(html).not.toContain('old');
  expect(html.match(/name="description"/g)).toHaveLength(1);
  expect(canonicalOf(html)).toBe('https://example.com/events');
  expect(html).toContain('property="og:image" content="https://example.com/share.jpg"');
});

test('a post is described by its own words, picture and author', async () => {
  await addSamples();
  const [post] = samplePosts;
  const html = await open(`/blog/${post._id}`);
  expect(html).toContain(`<title>${post.title} | Theeruttop</title>`);
  expect(html).toContain('<noscript><h1>TV makers are adding');
  expect(html).toContain(`property="og:image" content="${siteUrl}${post.coverImageUrl}"`);
  expect(structuredDataOf(html)).toMatchObject({
    '@type': 'BlogPosting',
    headline: post.title,
    author: { name: 'Mali Sample', url: 'https://example.com/profiles/mali' },
  });
});

test('an event says when it starts on the clock of the place, and whether it is online', async () => {
  await addSamples();
  const inTokyo = structuredDataOf(await open('/events/5a5a5a5a5a5a5a5a5a5a0601'));
  expect(inTokyo.startDate).toMatch(/T20:00:00\+09:00$/);
  expect(inTokyo.location['@type']).toBe('Place');
  const online = structuredDataOf(await open('/events/5a5a5a5a5a5a5a5a5a5a0602'));
  expect(online.location).toMatchObject({ '@type': 'VirtualLocation' });
});

test('projects and people are described, and a person has one real address', async () => {
  await addSamples();
  expect(structuredDataOf(await open('/projects/5a5a5a5a5a5a5a5a5a5a0401')).name).toBe('Bus stop board');
  const byId = await open(`/profiles/${mali._id}`);
  expect(canonicalOf(byId)).toBe('https://example.com/profiles/mali');
  expect(structuredDataOf(byId).mainEntity.name).toBe('Mali Sample');
});

test('text from people can not become part of the page', async () => {
  const title = '</title></script><script>alert(1)</script>"$&';
  const { id } = await Post.create({
    title,
    tag: 'x',
    body: 'x',
    author: mali._id,
    authorName: '<b>Gone</b>',
  });
  const html = await open(`/blog/${id}`);
  expect(html).not.toContain('<script>alert');
  expect(html).not.toContain('<b>');
  expect(structuredDataOf(html)).toMatchObject({ headline: title, author: { name: '<b>Gone</b>' } });
});

test.each(['/nothing', '/blog/nothing', '/blog/5a5a5a5a5a5a5a5a5a5a0399', '/profiles/nobody'])(
  '%s does not exist, and says so to search engines',
  async path => expect(await open(path, 404)).toContain('content="noindex"')
);

test.each([
  '/sign-in',
  '/account/education/new',
  '/organizer',
  '/blog/new',
  '/blog/5a5a5a5a5a5a5a5a5a5a0301/take-down',
  '/events/5a5a5a5a5a5a5a5a5a5a0601/report',
  '/profiles/5a5a5a5a5a5a5a5a5a5a0101/block',
  '/events/5a5a5a5a5a5a5a5a5a5a0601/edit',
])('%s stays out of search results', async path => expect(await open(path)).toContain('content="noindex"'));

test('robots.txt points to the sitemap, which lists what people published', async () => {
  await addSamples();
  expect(await open('/robots.txt')).toContain('Sitemap: https://example.com/sitemap.xml');
  const { text, type } = await request(site).get('/sitemap.xml').expect(200);
  expect(type).toBe('application/xml');
  expect(text).toContain('<loc>https://example.com/about</loc>');
  expect(text).toContain('<loc>https://example.com/profiles/mali</loc>');
  expect(text.match(/\/blog\//g)).toHaveLength(samplePosts.length);
});

test.each([
  ['/project/5a5a5a5a5a5a5a5a5a5a0401', '/projects/5a5a5a5a5a5a5a5a5a5a0401'],
  ['/project', '/projects'],
  ['/resume', '/about'],
  ['/admin', '/account'],
  ['/dashboard', '/account'],
  ['/dashboard/profile', '/account'],
])('the old address %s leads to %s', async (old, current) => {
  await request(site).get(old).expect(301).expect('location', current);
});

test('without a build, the server says what to do', async () => {
  const empty = express().use(pageRoutes({ siteUrl }, join(folder, 'missing')));
  const { text } = await request(empty).get('/').expect(503);
  expect(text).toContain('npm run build');
});

test('the data behind the pages stays out of search results', async () => {
  const { headers } = await request(app).get('/api/posts').expect(200);
  expect(headers['x-robots-tag']).toBe('noindex');
});

test('formatted text becomes plain paragraphs and a short summary', () => {
  expect(toParagraphs('<h2>Hi</h2><p>a &amp;amp; <b>b</b></p><p></p>')).toEqual(['Hi', 'a &amp; b']);
  expect(summarize('one two three', 9)).toBe('one two…');
  expect(summarize('short')).toBe('short');
});
