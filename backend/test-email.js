require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

transporter.verify(function (error, success) {
    if (error) {
        console.log("ERROR_IN_NODE:", error);
        process.exit(1);
    } else {
        console.log("SUCCESS_READY_TO_SEND");
        process.exit(0);
    }
});
