import mongoose, { Schema } from 'mongoose';

const postSchema = new Schema({
  title: String,
  author: String, // the owner's name, kept for when their account is gone
  tag: String,
  image: String, // the address of a picture, such as /api/images/<id>
  imageAlt: String,
  body: String, // HTML from the editor. The client cleans it before showing it.
  datePosted: { type: Date, default: Date.now },
  _user: { type: Schema.Types.ObjectId, ref: 'users' },
});

// The collection keeps its 2018 name, so an old database still works.
export const Post = mongoose.model('blogPosts', postSchema, 'blogposts');
