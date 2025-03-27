const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const passport = require('./config/passportConfig');
const session = require('express-session');
const cors = require('cors');
const config = require('./config/dotenv');
const errorHandler = require('./middlewares/errorHandler');
const userRoutes = require('./routes/users');
const petRoutes = require('./routes/pets');
const reminderRoutes = require('./routes/reminders');
const deviceRoutes = require('./routes/devices');
const cron = require('node-cron');
const { runScheduledReminders } = require('./services/scheduler');

const app = express();

connectDB();

app.use(cors({
    origin: config.CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.options('*', cors());

app.use(express.json());

app.use('/api/auth', authRoutes);

app.use(
    session({
        secret: config.SESSION_SECRET,
        resave: false,
        saveUninitialized: true,
    })
);

app.use(passport.initialize());
app.use(passport.session());


app.use('/api/users', userRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/devices', deviceRoutes);

app.use(errorHandler)

let server;

if (config.NODE_ENV !== "test") {
    server = app.listen(config.PORT, () => {
        console.log(`Server running on port ${config.PORT}`);
    });
}

cron.schedule('* * * * *', runScheduledReminders);

module.exports = { app, server };