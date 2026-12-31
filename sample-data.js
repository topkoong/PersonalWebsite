// Placeholder entries for the local site only. None of this is original content.
//   node sample-data.js           add (or reset) the samples
//   node sample-data.js --remove  remove only the samples
const mongoose = require("mongoose");
["User", "Project", "Blog", "Profile"].forEach(m => require("./models/" + m));

const id = n => new mongoose.Types.ObjectId("5a5a5a5a5a5a5a5a5a5a5a" + n);
const by = "Sample author";
const samples = {
  blogPosts: [
    { _id: id("01"), title: "[Sample] First blog post", author: by, tag: "sample", datePosted: new Date("2018-03-19"),
      body: "<p>This is placeholder text, not one of your original posts. It shows how a post looked on the blog page, including the way longer posts were cut off in the list.</p><p>Posts could use <strong>bold</strong>, <em>italics</em> and lists:</p><ul><li>First item</li><li>Second item</li></ul>" },
    { _id: id("02"), title: "[Sample] Second blog post", author: by, tag: "sample", datePosted: new Date("2018-05-03"),
      body: "<p>Another short placeholder post.</p>" }
  ],
  projects: [
    { _id: id("11"), title: "[Sample] Project one", technology: "React, Redux, Express, MongoDB", creator: by, datePosted: new Date("2018-03-14"),
      description: "Placeholder description showing how a project card looked." },
    { _id: id("12"), title: "[Sample] Project two", technology: "Node.js", creator: by, datePosted: new Date("2018-04-19"),
      description: "A second placeholder project." }
  ],
  profile: [
    { _id: id("21"), _user: id("31"), handle: "sample", status: "[Sample] Developer", company: "Sample Company", location: "Sample City",
      skills: ["Sample skill 1", "Sample skill 2", "Sample skill 3", "Sample skill 4"],
      experience: [{ title: "Sample position", company: "Sample Company", location: "Sample City", from: new Date("2017-01-01"), to: null, current: true, description: "Placeholder experience." }],
      education: [{ school: "Sample University", degree: "Sample degree", fieldofstudy: "Sample field", from: new Date("2015-01-01"), to: new Date("2017-01-01"), description: "Placeholder education." }] }
  ]
};

(async () => {
  mongoose.set("strictQuery", true);
  await mongoose.connect("mongodb://127.0.0.1:27017/personal-website");
  for (const [name, docs] of Object.entries(samples)) {
    const Model = mongoose.model(name);
    for (const doc of docs) {
      await Model.deleteOne({ _id: doc._id });
      if (!process.argv.includes("--remove")) await Model.create(doc);
    }
    console.log(name, await Model.countDocuments());
  }
  await mongoose.disconnect();
})().catch(err => { console.error(err); process.exit(1); });
