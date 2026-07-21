import amqplib from "amqplib";
import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config();

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);

export async function startSendOtpConsumer() {
    try {
        // Connect to RabbitMQ
        const connection = await amqplib.connect({
            protocol: "amqp",
            hostname: process.env.Rabbitmq_Host!,
            port: 5672,
            username: process.env.Rabbitmq_Username!,
            password: process.env.Rabbitmq_password!
        });

        const channel = await connection.createChannel();

        const queueName = "send-otp";

        await channel.assertQueue(queueName, {
            durable: true
        });

        console.log(
            "🐰 Mail service consumer started, listening for OTP emails"
        );

        channel.consume(queueName, async (msg) => {
            if (msg) {
                try {
                    // Get email data from RabbitMQ message
                    const { to, subject, body } = JSON.parse(
                        msg.content.toString()
                    );

                    // Send email using Resend API
                    const { data, error } = await resend.emails.send({
                        from: "Chat App <onboarding@resend.dev>",
                        to: [to],
                        subject: subject,
                        text: body
                    });

                    if (error) {
                        throw new Error(error.message);
                    }

                    console.log(`OTP mail sent to ${to}`);
                    console.log("Resend response:", data);

                    // Remove message from RabbitMQ queue
                    channel.ack(msg);

                } catch (err) {
                    console.log("Failed to send OTP:", err);
                }
            }
        });

    } catch (err: any) {
        console.log(
            "Failed to start RabbitMQ consumer:",
            err
        );
    }
}

// import amqplib from "amqplib"
// import dotenv from "dotenv"
// import nodemailer from "nodemailer"
// dotenv.config()

// export async function startSendOtpConsumer() {
//     try {
//         const connection = await amqplib.connect({
//             protocol: "amqp",
//             hostname: process.env.Rabbitmq_Host!,
//             port: 5672,
//             username: process.env.Rabbitmq_Username!,
//             password: process.env.Rabbitmq_password!
//         })

//         const channel = await connection.createChannel()

//         const queueName = "send-otp"

//         await channel.assertQueue(queueName, {
//             durable: true
//         })

//         console.log("🐰 Mail service consumer started, listening for otp emails");

//         channel.consume(queueName, async(msg)=>{
//             if(msg)
//             {
//                 try{
//                     const {to, subject, body}=JSON.parse(msg.content.toString())

//                     const transporter = nodemailer.createTransport({
//                         host: "smtp.gmail.com",
//                         port: 465,
//                         auth:{
//                             user: process.env.USER,
//                             pass: process.env.PASSWORD
//                         }
//                     })

//                     //send the mail
//                     await transporter.sendMail({
//                         from: "Chat-App",
//                         to,
//                         subject,
//                         text: body
//                     })

//                     console.log(`OTP mail sent to ${to}`);

//                     channel.ack(msg)
//                 }catch(err)
//                 {
//                     console.log("Failed to send OTP: ", err);
//                 }
//             }
//         })
//     } catch (err: any) {
//         console.log("Failed to start rabbitmq consumer: ", err);
//     }
// }