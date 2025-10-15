const express = require('express');
const cors = require('cors');
const app = express();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Blog = require('./mymodel/blogg');
const User = require('./mymodel/user');

const JWT_SECRET = 'thisismysecretkey1234';


app.use(cors());
app.use(express.json());


mongoose.connect('mongodb+srv://anshikagaur68013_db_user:Ansh123@cluster0.jyirzlx.mongodb.net/blogdb?retryWrites=true&w=majority&appName=Cluster0', {
         useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));


app.get('/', (req, res) => {
  res.send('my blog backend server is running noww');
});


app.get('/blogs', async (req, res) => {
  const blogs = await Blog.find();
  res.json(blogs);
});


app.post('/blogs', authenticate, async (req, res) => {
  const { title, description } = req.body;
  const blog = new Blog({ title, description });
  await blog.save();
  res.status(201).json(blog);
});


app.put('/blogs/:id', authenticate, async (req, res) => {
  const { title, description } = req.body;
  const blog = await Blog.findByIdAndUpdate(req.params.id, { title, description }, { new: true });
  if (blog) res.json(blog);
  else res.status(404).json({ message: 'Blog isss not found' });
});

app.delete('/blogs/:id', authenticate, async (req, res) => {
  await Blog.findByIdAndDelete(req.params.id);
  res.json({ message: 'Blog has been deleted' });
});


app.post('/signup', async (req, res) => {
  try {
    const { username, password } = req.body;

    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword });
    await user.save();

    res.status(201).json({ message: 'User has been created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error haai yaha', error: err.message });
  }
});


app.post('/signin', async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});


function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
                 if (err) return res.status(403).json({ message: 'Invalid token' });
    req.userId = decoded.userId;
    next();
  });
}


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something broke heree!', error: err.message });
});


const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
