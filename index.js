const express = require('express');
const app = express();
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

// MongoDB
mongoose.connect(process.env.MONGO_URI);

// Schemas
const userSchema = new mongoose.Schema({
  username: String
});

const exerciseSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  description: String,
  duration: Number,
  date: Date
});

const User = mongoose.model('User', userSchema);
const Exercise = mongoose.model('Exercise', exerciseSchema);

// CREATE USER
app.post('/api/users', async (req, res) => {
  const user = await User.create({ username: req.body.username });
  res.json({ username: user.username, _id: user._id });
});

// GET USERS
app.get('/api/users', async (req, res) => {
  const users = await User.find({}, { username: 1 });
  res.json(users);
});

// ADD EXERCISE
app.post('/api/users/:_id/exercises', async (req, res) => {
  const user = await User.findById(req.params._id);

  const exercise = await Exercise.create({
    userId: user._id,
    description: req.body.description,
    duration: Number(req.body.duration),
    date: req.body.date ? new Date(req.body.date) : new Date()
  });

  res.json({
    _id: user._id,
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date.toDateString()
  });
});

// GET LOGS
app.get('/api/users/:_id/logs', async (req, res) => {
  const user = await User.findById(req.params._id);

  let filter = { userId: user._id };

  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) filter.date.$lte = new Date(req.query.to);
  }

  let query = Exercise.find(filter);

  if (req.query.limit) {
    query = query.limit(Number(req.query.limit));
  }

  const logs = await query;

  res.json({
    username: user.username,
    _id: user._id,
    count: logs.length,
    log: logs.map(e => ({
      description: e.description,
      duration: e.duration,
      date: e.date.toDateString()
    }))
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});