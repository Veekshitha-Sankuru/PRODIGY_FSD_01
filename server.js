const express = require('express');
const bcrypt = require('bcrypt');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = 3000;

/* ===============================
   MIDDLEWARE
================================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: 'supersecretkey',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // using http
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

/* ===============================
   TEMP USER STORAGE
================================= */
const users = [];

/* ===============================
   REGISTER
================================= */
app.post('/register', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'All fields required' });
    }

    const userExists = users.find(u => u.username === username);
    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    users.push({ username, password: hashedPassword });

    res.json({ message: 'Registered successfully. You can login now.' });
});

/* ===============================
   LOGIN
================================= */
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }

    req.session.user = user.username;

    res.json({ message: 'Login successful' });
});

/* ===============================
   PROTECTED ROUTE
================================= */
app.get('/dashboard-data', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    res.json({ message: `Welcome ${req.session.user}` });
});

/* ===============================
   LOGOUT
================================= */
app.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({ message: 'Logged out' });
    });
});

/* ===============================
   START SERVER
================================= */
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});