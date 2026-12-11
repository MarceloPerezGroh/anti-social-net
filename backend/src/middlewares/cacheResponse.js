const { getRedisClient } = require('../config/redis');

function cacheResponse({ key, ttlSeconds, isValid = () => true, statusCode = 200 }) {
    if (typeof key !== 'string' && typeof key !== 'function') {
        throw new TypeError('La clave de caché debe ser texto o una función.');
    }

    if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) {
        throw new RangeError('El TTL de caché debe ser un entero positivo en segundos.');
    }

    if (typeof isValid !== 'function') {
        throw new TypeError('El validador de la respuesta cacheada debe ser una función.');
    }

    if (!Number.isInteger(statusCode) || statusCode < 100 || statusCode > 599) {
        throw new RangeError('El código HTTP de la respuesta cacheada no es válido.');
    }

    return async (req, res, next) => {
        if (req.method !== 'GET') {
            return next();
        }

        const cacheKey = typeof key === 'function' ? key(req) : key;
        if (typeof cacheKey !== 'string' || cacheKey.length === 0) {
            return next();
        }

        res.locals.responseCache = { key: cacheKey, ttlSeconds };

        const redisClient = getRedisClient();
        if (!redisClient) {
            return next();
        }

        try {
            const cachedValue = await redisClient.get(cacheKey);
            if (cachedValue === null) {
                return next();
            }

            try {
                const responseBody = JSON.parse(cachedValue);
                if (isValid(responseBody)) {
                    return res.status(statusCode).json(responseBody);
                }
            } catch {
                // Un JSON inválido o inesperado se trata como un cache miss.
            }

            try {
                await redisClient.del(cacheKey);
            } catch {
                // La API continúa con la fuente de datos principal.
            }
        } catch {
            // Redis es una optimización; ante errores se continúa con Mongo.
        }

        return next();
    };
}

module.exports = { cacheResponse };
