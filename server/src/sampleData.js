// Placeholder entries for trying the site locally. None of this is real content.
const id = ending => `5a5a5a5a5a5a5a5a5a5a5a${ending}`;
const _user = id('31');
const author = 'Sample author';

export const sampleUser = { _id: _user, displayName: 'Sample User', image: '' };

export const samplePosts = [
  {
    _id: id('01'), _user, author, title: '[Sample] First blog post', tag: 'sample', datePosted: '2018-03-19',
    body: '<p>This is placeholder text, not one of the original posts. It shows how a post looks, including the way longer posts are shortened in the list.</p><h2>A heading</h2><p>Posts can use <strong>bold</strong>, <em>italics</em>, <a href="https://example.com">links</a> and lists:</p><ul><li>First item</li><li>Second item</li></ul><blockquote>And quotes, too.</blockquote>',
  },
  {
    _id: id('02'), _user, author, title: '[Sample] Second blog post', tag: 'sample', datePosted: '2018-05-03',
    body: '<p>Another short placeholder post.</p>',
  },
];

export const sampleProjects = [
  {
    _id: id('11'), _user, creator: author, title: '[Sample] Project one', datePosted: '2018-03-14',
    technology: 'React, Express, MongoDB', description: 'Placeholder description showing how a project looks.',
  },
  {
    _id: id('12'), _user, creator: author, title: '[Sample] Project two', datePosted: '2018-04-19',
    technology: 'Node.js', description: 'A second placeholder project.',
  },
];

export const sampleProfiles = [
  {
    _id: id('21'), _user, handle: 'sample', status: 'Developer', company: 'Sample Company', location: 'Sample City',
    bio: 'Placeholder bio for the sample profile.',
    skills: ['Sample skill 1', 'Sample skill 2', 'Sample skill 3', 'Sample skill 4'],
    experience: [
      { title: 'Sample position', company: 'Sample Company', location: 'Sample City', from: '2017-01-01', to: null, current: true, description: 'Placeholder experience.' },
    ],
    education: [
      { school: 'Sample University', degree: 'Sample degree', fieldofstudy: 'Sample field', from: '2015-01-01', to: '2017-01-01', description: 'Placeholder education.' },
    ],
  },
];
