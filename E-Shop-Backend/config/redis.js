const redis = require('redis');
require('dotenv').config();

const client = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379
});

client.on('error', (err) => console.error('Redis Client Error', err));
client.on('connect', () => console.log('Redis Client Connected'));

const connectRedis = async () => {
  try {
    await client.connect();
    console.log('Redis connection established.');
  } catch (error) {
    console.error('Redis connection error:', error);
  }
};

module.exports = { client, connectRedis };


