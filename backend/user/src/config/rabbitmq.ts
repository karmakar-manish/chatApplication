import amqplib from "amqplib"
import dotenv from "dotenv"

dotenv.config()

let channel: amqplib.Channel

export async function connectRabbitMQ() {
    try {
        const connection = await amqplib.connect({
            protocol: "amqp",
            hostname: process.env.Rabbitmq_Host!,
            port: 5672,
            username: process.env.Rabbitmq_Username!,
            password: process.env.Rabbitmq_password!
        })

        channel = await connection.createChannel()

        console.log("🐰 Connected to rabbitmq");
    } catch (err: any) {
        console.log("Failed to connect to rabbitmq: ", err);
    }
}

export async function publishToQueue(queueName: string, message: any) {
    if (!channel) {
        console.log("Rabbitmq channel is not initialized");
        return
    }

    await channel.assertQueue(queueName, {
        durable: true   //retry if failure
    })

    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
        persistent: true
    })
}