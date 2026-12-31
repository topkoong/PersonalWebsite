// The community's name, and the words on Home and About. Edit them here.

export const site = {
  name: 'Theeruttop',
  headline: 'A place for developers to write, build and meet',
  tagline:
    'Read what members are working on, show what you made, and come to an event. Reading is open to everyone.',
  // Shown one after the other on the moving board on Home. Short words work best.
  boardWords: ['BUILD', 'WRITE', 'MEET', 'SHARE'],
};

export const organizer = {
  name: 'Theerut Foongkiatcharoen',
  nickname: 'Top',
  bio: "I'm Theerut, but call me Top. I'm a full stack web developer and software engineer, originally from Bangkok, Thailand, and I'm the main organizer of this community.",
  // Put a photo in client/public and write its name here, such as '/photo.jpg'.
  photo: null,
  // The handle of your profile here, such as 'top', to link to it.
  handle: null,
};

export const about = {
  title: 'About the community',
  intro: 'For developers who like to make things, and to hear how other people make theirs.',
  activities: [
    {
      title: 'Write',
      text: 'Share something you learned, tried or got wrong. Short posts are welcome.',
      to: '/blog',
      linkText: 'Read the blog',
    },
    {
      title: 'Build',
      text: 'Show a project, finished or not, and what it is built with.',
      to: '/projects',
      linkText: 'See the projects',
    },
    {
      title: 'Meet',
      text: 'Come to a meetup, talk or workshop, or add one of your own.',
      to: '/events',
      linkText: 'Find an event',
    },
  ],
  guidelines: [
    'Be kind. Talk about the work, not the person.',
    "Share your own work, and say so when something is someone else's.",
    'Questions from beginners are good questions.',
    'No advertising, and no posts only to sell something.',
  ],
};
