const { createClient } = require('redis');

let redisClient;
let shuttingDown = false;
let lastErrorLogAt = 0;

function connectToRedis() {
    const url = process.env.REDIS_URL?.trim();

    if (!url) {
        console.warn('[Redis] REDIS_URL no está configurada; la caché queda deshabilitada.');
        return;
    }

    if (redisClient) {
        return;
    }

    try {
        redisClient = createClient({
            url,
            socket: { connectTimeout: 5000 },
        });

        redisClient.on('error', (error) => {
            const now = Date.now();
            if (now - lastErrorLogAt >= 30000) {
                console.warn('[Redis] Error de conexión; se volverá a intentar:', error.message);
                lastErrorLogAt = now;
            }
        });

        redisClient.on('ready', () => {
            lastErrorLogAt = 0;
            console.log('[Redis] Conexión establecida.');
        });

        redisClient.connect().catch((error) => {
            if (!shuttingDown) {
                console.warn('[Redis] No se pudo establecer la conexión inicial:', error.message);
            }
        });
    } catch (error) {
        redisClient = undefined;
        console.warn('[Redis] Configuración inválida; la caché queda deshabilitada:', error.message);
    }
}

function getRedisClient() {
    return redisClient?.isReady ? redisClient : null;
}

async function disconnectRedis() {
    if (!redisClient) {
        return;
    }

    shuttingDown = true;
    const client = redisClient;
    redisClient = undefined;

    if (client.isOpen) {
        await client.close();
    } else {
        client.destroy();
    }

    console.log('[Redis] Conexión cerrada.');
}

module.exports = { connectToRedis, disconnectRedis, getRedisClient };