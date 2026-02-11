const amqp = require('amqplib');

// RabbitMQ connection URL from environment variables
const RABBITMQ_URL = process.env.RABBIT_URL;

let connection, channel;

async function connect() {

    // Establish connection to RabbitMQ and create a channel
    //channel kya hota hei?
    //channel ek virtual connection hota hei jo connection ke andar banta hei, jisse hum messages ko send aur receive kar sakte hei. channel ke through hum multiple messages ko handle kar sakte hei bina connection ko bar bar open aur close kiye.
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    console.log('Connected to RabbitMQ');
}

//RabbitMQ ek asynchronous messaging system hai jo microservices ke beech communication ke liye use hota hai.
// subscribeToQueue function kya karega? subscribeToQueue function ek queue ko subscribe karega, jisme hum callback function pass karenge, jisse jab bhi us queue me koi message aayega to wo callback function execute hoga, aur us message ko process karega. 
// publishToQueue function kya karega? publishToQueue function ek message ko ek specific queue me publish karega, jisse wo message us queue me store ho jayega, aur phir us message ko consume kiya ja sakta hai.
async function subscribeToQueue(queueName, callback) {
    if (!channel) await connect();
    await channel.assertQueue(queueName);
    channel.consume(queueName, (message) => {
        callback(message.content.toString());
        channel.ack(message);
    });
}

async function publishToQueue(queueName, data) {
    if (!channel) await connect();
    await channel.assertQueue(queueName);
    channel.sendToQueue(queueName, Buffer.from(data));
}

module.exports = {
    subscribeToQueue,
    publishToQueue,
    connect,
};
