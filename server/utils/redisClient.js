import redis from 'redis';
import { promisify } from 'util';

let client;

if (process.env.REDIS_URL) {
  client = redis.createClient({
    url: process.env.REDIS_URL,
    socket: {
      reconnectStrategy: (retries) => Math.min(retries * 100, 5000) // Exponential backoff
    }
  });

  client.on('error', (err) => {
    console.error('Redis error:', err);
  });

  client.on('connect', () => {
    console.log('Connected to Redis');
  });

  // Promisify Redis methods
  client.getAsync = promisify(client.get).bind(client);
  client.setAsync = promisify(client.set).bind(client);
  client.delAsync = promisify(client.del).bind(client);
}

export default client;