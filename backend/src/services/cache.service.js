const { getRedisClient } = require('../config/redis');

async function setJsonCache(key, value, ttlSeconds) {
    if (typeof key !== 'string' || key.length === 0) {
        throw new TypeError('La clave de caché debe ser texto no vacío.');
    }

    if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) {
        throw new RangeError('El TTL de caché debe ser un entero positivo en segundos.');
    }

    const redisClient = getRedisClient();
    if (!redisClient) {
        return false;
    }

    try {
        const serializedValue = JSON.stringify(value);
        if (serializedValue === undefined) {
            return false;
        }

        await redisClient.set(key, serializedValue, { EX: ttlSeconds });
        return true;
    } catch {
        return false;
    }
}

async function deleteCacheKey(key) {
    if (typeof key !== 'string' || key.length === 0) {
        throw new TypeError('La clave de caché debe ser texto no vacío.');
    }

    const redisClient = getRedisClient();
    if (!redisClient) {
        return false;
    }

    try {
        await redisClient.del(key);
        return true;
    } catch {
        return false;
    }
}

module.exports = { setJsonCache, deleteCacheKey };
