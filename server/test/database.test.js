import mongoose from 'mongoose';
import { beforeEach, expect, test } from 'vitest';
import { prepareDemo } from '../src/database/demo.js';
import { migrate, needsMigration } from '../src/database/migrate.js';
import { samplePosts, sampleUsers } from '../src/database/sampleData.js';
import { addSamples, removeSamples } from '../src/database/seed.js';
import { Post } from '../src/models/Post.js';
import { Profile } from '../src/models/Profile.js';
import { Project } from '../src/models/Project.js';
import { User } from '../src/models/User.js';
import { mali, useTestDatabase } from './helpers.js';

useTestDatabase();

const { ObjectId } = mongoose.Types;
const user = new ObjectId(mali._id);
const day = new Date('2018-03-19');

beforeEach(() => mongoose.connection.db.dropCollection('blogposts'));

async function add2018Records() {
  const { db } = mongoose.connection;
  await db.collection('users').insertOne({ _id: user, googleId: 'g', displayName: 'Top', image: 'a.jpg' });
  await db.collection('blogposts').insertOne({
    _user: user,
    title: 'First',
    author: 'Top K',
    tag: 'life',
    body: '<p>Hi</p>',
    datePosted: day,
    __v: 0,
  });
  await db.collection('projects').insertOne({
    _user: user,
    title: 'Site',
    creator: 'Top K',
    technology: 'React, Express,',
    description: 'This one',
  });
  await db.collection('profiles').insertOne({
    _user: user,
    handle: 'top',
    status: 'Developer',
    skills: ['JS'],
    githubusername: 'top',
    date: day,
    website: 'https://example.com',
    social: { twitter: 'https://example.com/t' },
    experience: [{ _id: new ObjectId(), title: 'Dev', company: 'Acme', from: day, current: true }],
    education: [{ _id: new ObjectId(), school: 'SU', degree: 'MS', fieldofstudy: 'CS', from: day, to: day }],
  });
}

test('a 2018 database gets the current names, and nothing is lost', async () => {
  const { db } = mongoose.connection;
  await add2018Records();
  expect(await needsMigration(db)).toBe(true);
  expect(await migrate(db)).toEqual({ users: 1, posts: 1, projects: 1, profiles: 1, images: 0 });

  expect(await User.findById(user)).toMatchObject({ displayName: 'Top', avatarUrl: 'a.jpg' });
  const post = await Post.findOne().lean();
  expect(post).toMatchObject({ author: user, authorName: 'Top K', body: '<p>Hi</p>', createdAt: day });
  expect(post).not.toHaveProperty('_user');
  expect(await Project.findOne().lean()).toMatchObject({
    author: user,
    authorName: 'Top K',
    technologies: ['React', 'Express'],
    createdAt: expect.any(Date),
  });
  const profile = await Profile.findOne().lean();
  expect(profile).toMatchObject({
    user,
    handle: 'top',
    githubUsername: 'top',
    websiteUrl: 'https://example.com',
    socialLinks: { twitter: 'https://example.com/t' },
    experience: [{ title: 'Dev', company: 'Acme', startDate: day, endDate: null }],
    education: [{ school: 'SU', fieldOfStudy: 'CS', startDate: day, endDate: day }],
  });
  // Every converted record satisfies the current models.
  for (const Model of [User, Post, Project, Profile]) await (await Model.findOne()).validate();
});

test('converting twice changes nothing the second time', async () => {
  const { db } = mongoose.connection;
  await add2018Records();
  await migrate(db);
  const before = await Post.findOne().lean();
  expect(await needsMigration(db)).toBe(false);
  expect(await migrate(db)).toEqual({ users: 0, posts: 0, projects: 0, profiles: 0, images: 0 });
  expect(await Post.findOne().lean()).toEqual(before);
});

test('samples can be added, reset and removed without touching other records', async () => {
  await Post.create({ title: 'Mine', tag: 'x', body: 'x', author: user, authorName: 'Top' });
  await addSamples();
  await addSamples();
  expect(await Post.countDocuments()).toBe(samplePosts.length + 1);
  expect(await User.countDocuments()).toBe(sampleUsers.length);
  await removeSamples();
  expect((await Post.find()).map(({ title }) => title)).toEqual(['Mine']);
});

test('the demo starts with the samples and one organizer, and stays as it is until it is reset', async () => {
  expect(await prepareDemo()).toBe(true);
  expect(await User.find({ isOrganizer: true })).toMatchObject([{ displayName: 'Ploy Sample' }]);

  await Post.deleteMany();
  expect(await prepareDemo()).toBe(false);
  expect(await Post.countDocuments()).toBe(0);

  expect(await prepareDemo({ startAgain: true })).toBe(true);
  expect(await Post.countDocuments()).toBe(samplePosts.length);
});
