const { sendEmail } = require('./services/email.service');

sendEmail('squallyfire@gmail.com', 'nikita.finaev@seznam.com',
    '🦴 Don’t forget to feed Luna!',
    'Hi there! It’s time to feed your pet')
    .then(() => console.log('Test email sent'))
    .catch((err) => console.error('Failed to send test email:', err));