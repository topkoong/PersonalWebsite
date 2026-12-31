// The community's name, and the words on its main pages. Edit them here.
// The server reads this file too, for what search engines and link previews show.

/** The name of the community, and the words at the top of Home. */
export const site = {
  name: 'Theeruttop',
  headline: 'A place for developers to write, build and meet',
  tagline:
    'Read what members are learning, show what you are building, and find a meetup or workshop to join. Reading is open to everyone.',
  // For search results and link previews. About 150 characters fit.
  description:
    'A community where developers write about what they learn, share the projects they build, and meet at events. Free to read, open to everyone.',
  // Shown one after the other on the moving board on Home. Short words work best.
  boardWords: ['BUILD', 'WRITE', 'MEET', 'SHARE'],
};

/** The person shown as the main organizer. This gives no rights: see database/organizer.js on the server. */
export const organizer = {
  name: 'Theerut Foongkiatcharoen',
  nickname: 'Top',
  bio: "I'm Theerut, but call me Top. I'm a full stack web developer and software engineer, originally from Bangkok, Thailand, and I'm the main organizer of this community.",
  // Put a photo in client/public and write its name here, such as '/photo.jpg'.
  photo: null,
  // The handle of your profile here, such as 'top', to link to it.
  handle: null,
};

/**
 * The main pages. `title` is the heading, `tabTitle` is for the browser tab and search
 * results, `intro` is under the heading, and `description` is for search results.
 */
export const pages = {
  blog: {
    title: 'Blog',
    tabTitle: 'Blog posts by developers',
    intro: 'What members are learning, trying and reading about, newest first.',
    description:
      'Posts by developers: short guides, lessons from real projects, and news worth knowing. Read them all, or sign in and write your own.',
  },
  projects: {
    title: 'Projects',
    tabTitle: 'Projects by developers',
    intro: 'Things members have built, from weekend experiments to tools they use every day.',
    description:
      'Projects built by members of the community, with what each one does and what it is made with. Get ideas, or show your own.',
  },
  events: {
    title: 'Events',
    tabTitle: 'Developer meetups, talks and workshops',
    intro: 'Meetups, talks and workshops by members. Times are local to each event.',
    description:
      'Upcoming meetups, talks and workshops for developers, online and in person. See when and where, or announce your own.',
  },
  members: {
    title: 'Members',
    tabTitle: 'Developers in the community',
    intro: 'The people who write, build and organize here. Open a profile to see their work.',
    description:
      'Meet the developers in the community: what they work on, what they know, and everything they have published here.',
  },
  about: {
    title: 'About the community',
    tabTitle: 'About the community',
    intro: 'For developers who like to make things, and to hear how other people make theirs.',
    description:
      'What the community is for, how to take part, how members treat each other, and who organizes it.',
  },
};

/** The text of the browser tab, and the title in search results. */
export const tabTitle = title => `${title} | ${site.name}`;
export const homeTitle = `${site.name} | ${site.headline}`;

/** The About page: what people can do, the guidelines, and questions with answers. */
export const about = {
  activities: [
    {
      title: 'Write',
      text: 'Share something you learned, tried or got wrong. A short post about one small thing helps more than a perfect one you never finish.',
      to: '/blog',
      linkText: 'Read the blog',
    },
    {
      title: 'Build',
      text: 'Show a project, finished or not, and say what it is built with. Someone else may be stuck on the part you just solved.',
      to: '/projects',
      linkText: 'See the projects',
    },
    {
      title: 'Meet',
      text: 'Come to a meetup, talk or workshop, online or near you. Or add one of your own: two people and a table are enough.',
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
  questions: [
    {
      question: 'Who can join?',
      answer:
        'Anyone who writes code, or wants to learn. Students and beginners are as welcome as people who have done it for years.',
    },
    {
      question: 'Do I need an account?',
      answer: 'Not to read. You sign in with Google when you want to publish a post, a project or an event.',
    },
    {
      question: 'Who can change what I publish?',
      answer:
        'Only you can edit or delete it, and it always has your name on it. An organizer can take something down that breaks the guidelines, and tells you why.',
    },
    {
      question: 'Can I write something without publishing it?',
      answer:
        'Yes. Save it as a draft, and only you can see it. Publish it when it is ready, or make it a draft again later. You find all your work under My account.',
    },
    {
      question: 'What if something breaks the guidelines?',
      answer:
        'Sign in, open it and choose Report. The organizers see your report, and the author does not see who sent it. An organizer can take it down, and can block someone who keeps breaking the guidelines.',
    },
    {
      question: 'What happens if I leave?',
      answer:
        'You can delete your account under My account, which also removes your profile. Your posts, projects and events stay with your name on them, so delete those first if you want them gone.',
    },
  ],
};
