// Made-up people and entries for trying the site locally.
// The posts are short summaries, in our own words, of real articles they link to.
// The pictures in samples/ were drawn for this site.
const id = (kind, number) => `5a5a5a5a5a5a5a5a5a5a${kind}${String(number).padStart(2, '0')}`;

const people = [
  {
    key: 'mali',
    name: 'Mali Sample',
    status: 'Developer',
    company: 'Sample Studio',
    location: 'Bangkok',
    bio: 'Sample profile. Builds small gadgets and writes about screens and cameras.',
    skills: ['JavaScript', 'Arduino', 'CSS'],
    job: ['Front end developer', 'Sample Studio', '2023-02-01'],
    study: ['Sample University', 'BSc', 'Computer science', '2018-08-01', '2022-05-01'],
  },
  {
    key: 'kenji',
    name: 'Kenji Sample',
    status: 'Senior Developer',
    company: 'Sample Rail',
    location: 'Tokyo',
    bio: 'Sample profile. Interested in robots, trains and anything that moves by itself.',
    skills: ['Python', 'Robotics', 'Go'],
    job: ['Robotics engineer', 'Sample Rail', '2020-04-01'],
    study: ['Sample Institute', 'MEng', 'Robotics', '2016-04-01', '2020-03-01'],
  },
  {
    key: 'ana',
    name: 'Ana Sample',
    status: 'Student or Learning',
    company: '',
    location: 'Guatemala City',
    bio: 'Sample profile. Studies data science and drinks too much coffee.',
    skills: ['R', 'Python', 'D3'],
    job: ['Research assistant', 'Sample Lab', '2025-06-01'],
    study: ['Sample College', 'MSc', 'Data science', '2025-01-01', null],
  },
  {
    key: 'noah',
    name: 'Noah Sample',
    status: 'Instructor or Teacher',
    company: 'Sample Workshop',
    location: 'Leeds',
    bio: 'Sample profile. Repairs old consoles and teaches other people to do it.',
    skills: ['Electronics', 'C', 'Soldering'],
    job: ['Workshop teacher', 'Sample Workshop', '2019-09-01'],
    study: ['Sample Technical School', 'Diploma', 'Electronics', '2012-09-01', '2014-07-01'],
  },
];
const userId = key => id('01', people.findIndex(person => person.key === key) + 1);
const nameOf = key => people.find(person => person.key === key).name;

export const sampleUsers = people.map(({ key, name }) => ({
  _id: userId(key),
  displayName: name,
  avatarUrl: picture(key),
}));

export const sampleProfiles = people.map(
  ({ key, status, company, location, bio, skills, job, study }, index) => ({
    _id: id('02', index + 1),
    user: userId(key),
    handle: key,
    status,
    company,
    location,
    bio,
    skills,
    experience: [{ title: job[0], company: job[1], location, startDate: job[2], endDate: null }],
    education: [
      { school: study[0], degree: study[1], fieldOfStudy: study[2], startDate: study[3], endDate: study[4] },
    ],
  })
);

const posts = [
  {
    by: 'mali',
    picture: 'tv',
    alt: 'A television made of red, green, blue and cyan squares',
    tag: 'Screens',
    date: '2026-12-30T23:04:00Z',
    title: 'TV makers are adding a fourth color to their screens',
    text: [
      'The big electronics show in Las Vegas starts on January 6, and Engadget is already keeping a list of the new TVs. Most of them use Micro RGB, where the light behind the picture comes from separate red, green and blue LEDs instead of white or blue ones behind a filter.',
      'LG goes one step further and adds cyan to the mix on a 116-inch model. Hisense is also betting on a fourth color. The idea is that more colors of light behind the panel can show more colors in front of it.',
    ],
    source: ['Engadget', 'https://www.engadget.com/2360609/the-tvs-from-ces-2027-that-have-been-announced/'],
  },
  {
    by: 'kenji',
    picture: 'car',
    alt: 'A small yellow electric hatchback',
    tag: 'Cars',
    date: '2026-12-30T14:41:00Z',
    title: "Volkswagen's small electric hatchback gets a name and Rivian software",
    text: [
      "Volkswagen's little electric car, shown earlier as the ID.EVERY1, will be sold as the ID.Up. The Verge reports a starting price of about €20,000.",
      'It is the first car to come out of the joint venture between Volkswagen and Rivian. Fewer computers do more of the work, so the car needs less wiring.',
    ],
    source: [
      'The Verge',
      'https://www.theverge.com/transportation/1063540/vws-first-ev-with-rivian-tech-will-be-the-id-up',
    ],
  },
  {
    by: 'ana',
    picture: 'headphones',
    alt: 'Large open headphones with sound passing through them',
    tag: 'Audio',
    date: '2026-12-30T13:00:00Z',
    title: 'Open headphones that sound like the room, and share it too',
    text: [
      'Engadget reviewed the Grado GW200, a wireless pair with open backs. They cost $329, and Grado promises 60 hours on one charge. The reviewer liked how wide and live the music sounds.',
      'The catch comes with the design: sound leaks both ways. There is no noise cancelling, and people nearby will hear what you play. These are for home, not for the bus.',
    ],
    source: ['Engadget', 'https://www.engadget.com/2359214/grado-gw200-review/'],
  },
  {
    by: 'noah',
    picture: 'cartridge',
    alt: 'A game cartridge above the slot of a console',
    tag: 'Games',
    date: '2026-12-29T17:00:00Z',
    title: 'A $229 box that copies your old game cartridges to a PC',
    text: [
      'The Polymega Remix reads old game discs, and cartridges too if you buy the right adapter. It copies each game to a Windows PC, and the PC does the playing.',
      'Engadget found it easy to use, and it means you can play the games you own without hunting for downloads. For now it works only with Windows.',
    ],
    source: ['Engadget', 'https://www.engadget.com/2358912/polymega-remix-review/'],
  },
  {
    by: 'noah',
    picture: 'repair',
    alt: 'A game controller opened up beside a screwdriver',
    tag: 'Repair',
    date: '2026-12-29T12:00:00Z',
    title: 'iFixit now keeps a list of everything you own that could break',
    text: [
      'iFixit has added Workbench, a free feature in its app and on its website. You tell it which devices you have, by typing or by taking a photo, and it keeps their manuals and repair guides together.',
      'WIRED tried it with headphones, laptops and bicycles, and it recognized most of them. When something breaks, a chatbot points you to a guide and the parts you need.',
    ],
    source: ['WIRED', 'https://www.wired.com/story/ifixit-workbench-is-a-repair-shop-on-your-phone/'],
  },
  {
    by: 'kenji',
    picture: 'bin',
    alt: 'A smiling trash can on wheels in a train station',
    tag: 'Robots',
    date: '2026-12-28T10:30:00Z',
    title: 'The trash cans at Shinjuku Station have learned to drive',
    text: [
      "About 2.7 million people pass through Tokyo's Shinjuku Station on an average day, and it has only seven sets of trash cans. This fall the railway company JR East tried something new: bright trash cans with cartoon eyes that drive themselves through the crowd.",
      'They move at about 0.6 miles per hour, slow enough to test among passengers. WIRED spoke to the person running the trial, who expects more uses to follow.',
    ],
    source: [
      'WIRED',
      'https://www.wired.com/story/why-adorable-self-driving-trash-cans-have-been-unleashed-in-japans-busiest-train-station/',
    ],
  },
  {
    by: 'ana',
    picture: 'coffee',
    alt: 'A coffee cup under a hot sun',
    tag: 'Climate',
    date: '2026-12-27T10:30:00Z',
    title: 'Warmer weather is making good coffee a little worse',
    text: [
      'Researchers compared expert tasting scores for coffee grown near Antigua, Guatemala, with weather records. WIRED reports that heat and changing rainfall are already lowering the quality.',
      'Their model expects a drop of a little under one point out of 100 if the world warms by 2 degrees Celsius, and more than two points at 4 degrees. Small numbers, but prices for special coffee depend on them.',
    ],
    source: ['WIRED', 'https://www.wired.com/story/climate-change-is-coming-for-your-cup-of-coffee/'],
  },
  {
    by: 'mali',
    picture: 'phone',
    alt: 'A phone camera with a mountain in its lens',
    tag: 'Photos',
    date: '2026-08-01T13:30:00Z',
    title: 'Your phone takes flat photos on purpose',
    text: [
      'Phone cameras brighten shadows and darken bright areas so that signs, menus and faces are easy to read. That is useful, but it also makes photos look flat, according to a guide on The Verge.',
      'The advice is to use a camera app from another company and spend a little time editing. The sensors in new phones are good enough to reward the work.',
    ],
    source: ['The Verge', 'https://www.theverge.com/tech/973055/how-to-take-better-smartphone-photos'],
  },
];

export const samplePosts = posts.map(
  ({ by, picture: name, alt, tag, date, title, text, source: [site, url] }, index) => ({
    _id: id('03', index + 1),
    author: userId(by),
    authorName: nameOf(by),
    tag,
    title,
    coverImageUrl: picture(name),
    coverImageAlt: alt,
    createdAt: date,
    body: `${text.map(paragraph => `<p>${paragraph}</p>`).join('')}<p><a href="${url}">Read the full article on ${site}</a></p>`,
  })
);

const projects = [
  [
    'kenji',
    'board',
    'A departure board showing bus times',
    'Bus stop board',
    'Raspberry Pi, Python',
    '2026-11-22',
    'Sample project. A small screen by the front door that shows when the next three buses leave, so you know when to put your shoes on.',
  ],
  [
    'mali',
    'plant',
    'A potted plant with a sensor in the soil',
    'Thirsty plants',
    'Arduino, React, MongoDB',
    '2026-10-18',
    'Sample project. A sensor in each pot measures how dry the soil is. A web page lists the plants in the order they need water.',
  ],
  [
    'noah',
    'synth',
    'A keyboard with colored keys',
    'Pocket synth',
    'C, Teensy',
    '2026-09-05',
    'Sample project. A tiny music keyboard built from an old calculator case, with four sounds and one very loud button.',
  ],
  [
    'ana',
    'trail',
    'A trail winding over hills',
    'Trail map',
    'D3, Leaflet',
    '2026-07-12',
    'Sample project. A map that draws the height of a walk beside the route, so a steep hill is never a surprise.',
  ],
];

export const sampleProjects = projects.map(
  ([by, name, alt, title, technologies, createdAt, description], index) => ({
    _id: id('04', index + 1),
    author: userId(by),
    authorName: nameOf(by),
    title,
    technologies: technologies.split(', '),
    createdAt,
    description,
    coverImageUrl: picture(name),
    coverImageAlt: alt,
  })
);

// Every picture belongs to the person who uses it, like an uploaded one.
// The days are counted from today, so there are always events to come.
const events = [
  {
    by: 'kenji',
    title: 'Sample event: Show your robot night',
    daysFromNow: 12,
    time: ['11:00', '13:00'],
    timeZone: 'Asia/Tokyo',
    location: 'Sample Rail office, Tokyo',
    description:
      'A made-up event. Bring something that moves by itself, even if it only moves a little. Five short demos, then time to talk.',
  },
  {
    by: 'ana',
    title: 'Sample event: Draw your first chart with D3',
    daysFromNow: 26,
    time: ['17:00', '18:30'],
    timeZone: 'America/Guatemala',
    location: 'Online',
    description:
      'A made-up event. A workshop for people who have never used D3. You need a laptop and a browser.',
  },
  {
    by: 'mali',
    title: 'Sample event: Talks about tiny screens',
    daysFromNow: 47,
    time: ['12:00', '14:00'],
    timeZone: 'Asia/Bangkok',
    location: 'Sample Studio, Bangkok',
    description: 'A made-up event. Three talks of ten minutes about building for very small screens.',
  },
  {
    by: 'noah',
    title: 'Sample event: Repair cafe',
    daysFromNow: -16,
    time: ['10:00', '15:00'],
    timeZone: 'Europe/London',
    location: 'Sample Workshop, Leeds',
    description:
      'A made-up event that is already over. People brought broken consoles and fixed most of them.',
  },
];

const dayFromNow = days => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export const sampleEvents = events.map(({ by, daysFromNow, time, ...event }, index) => ({
  ...event,
  _id: id('06', index + 1),
  startsAt: `${dayFromNow(daysFromNow)}T${time[0]}:00Z`,
  endsAt: `${dayFromNow(daysFromNow)}T${time[1]}:00Z`,
  author: userId(by),
  authorName: nameOf(by),
}));

export const sampleImages = pictureOwners().map(([name, key]) => ({
  _id: picture(name).split('/').pop(),
  owner: userId(key),
  file: `${name}.webp`,
}));

function pictureOwners() {
  return [
    ...people.map(({ key }) => [key, key]),
    ...posts.map(post => [post.picture, post.by]),
    ...projects.map(([by, name]) => [name, by]),
  ];
}

function picture(name) {
  const names = [
    'mali',
    'kenji',
    'ana',
    'noah',
    'tv',
    'car',
    'headphones',
    'cartridge',
    'repair',
    'bin',
    'coffee',
    'phone',
    'board',
    'plant',
    'synth',
    'trail',
  ];
  return `/api/images/${id('05', names.indexOf(name) + 1)}`;
}
