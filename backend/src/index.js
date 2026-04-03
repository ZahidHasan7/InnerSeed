require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'InnerSeed backend running' });
});

// Routes — uncomment each one only after you create the file
// app.use('/auth',         require('./routes/auth'));
// app.use('/children',     require('./routes/children'));
// app.use('/observations', require('./routes/observations'));
// app.use('/dashboard',    require('./routes/dashboard'));
// app.use('/feedback',     require('./routes/feedback'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});