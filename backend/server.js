const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const passport = require('./config/passportConfig');
const session = require('express-session');
const cors = require('cors');
const config = require('./config/dotenv');
const errorHandler = require('./middlewares/errorHandler');
const userRoutes = require('./routes/users.routes');
const petRoutes = require('./routes/pets.routes');
const reminderRoutes = require('./routes/reminders.routes');
const reminderLogsRoutes = require('./routes/reminderLogs.routes');
const deviceRoutes = require('./routes/devices.routes');
const cron = require('node-cron');
const { runScheduledReminders, recoverMissedNotifications } = require('./services/scheduler.service');
const feedingRoutes = require('./routes/feeding.routes');
const notificationRoutes = require('./routes/notification.routes');
const RemindersSchedulerService = require("./services/reminder.scheduler.service")

// init services
require("./services/device.service")
require("./services/notification.service")
require("./services/reminderlog.service")

const app = express();

connectDB();

app.use(cors({
    origin: config.CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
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
app.use('/api/feeding', feedingRoutes);
app.use('/api/reminder-logs', reminderLogsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use(errorHandler)

let server;
if (config.NODE_ENV !== "test") {
    server = app.listen(config.HTTP_PORT, config.HTTP_HOST, () => {
        const address = server.address()
        console.log(`HTTP Server: running on ${address.address}:${address.port}`)
    });  
    server.on("error", (err) => {
        if (err.code === "EADDRINUSE") {
            console.error(`HTTP Server: port ${port} is already in use.`)
          } else {
            console.error("HTTP Server: errored:", err)
          }
          process.exit(1)
    });  
    recoverMissedNotifications()
}

// MQTT
const WebSocketServerSingleton = require("./utils/WebSocketServerSingleton")
const NotificationWsGateway = require("./gateways/ws/NotificationWsGateway")
const wss = WebSocketServerSingleton.getInstance()
wss.registerGateway("/notifications", NotificationWsGateway)
wss.listen(server)

// MQTT
const mqtt = require("mqtt")
const DeviceMqttGateway = require("./gateways/mqtt/DeviceMqttGateway")
const mqttClient = mqtt.connect(`mqtt://${process.env.MQTT_HOST}:${process.env.MQTT_PORT}`)
new DeviceMqttGateway(mqttClient)

cron.schedule('* * * * *', runScheduledReminders);
RemindersSchedulerService.startReminderScheduler()

async function test() {
    const NotificationService = require("./services/notification.service")
    await NotificationService.sendEmail("blasterjaxx.ixi@gmail.com", "HA")
    await NotificationService.sendFeedingReminder("blasterjaxx.ixi@gmail.com", "684a81f9ca32a1f6e3a8a4ae", "684a820eca32a1f6e3a8a4bb", "pete")
    await NotificationService.sendLowFoodLevelAlert("blasterjaxx.ixi@gmail.com", "684a81f9ca32a1f6e3a8a4ae", "684a820eca32a1f6e3a8a4bb", "pete")
    await NotificationService.sendMissedFeedingWarning("blasterjaxx.ixi@gmail.com", "684a81f9ca32a1f6e3a8a4ae", "684a820eca32a1f6e3a8a4bb", "pete")
}

test()

module.exports = { app, server };