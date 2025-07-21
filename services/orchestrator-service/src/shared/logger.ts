import pino from "pino";
import pinoHttp, { Options } from "pino-http";
import { IncomingMessage, ServerResponse } from "http";

const logger = pino({
    transport: {
        target: "pino-pretty",
        options: {
            translateTime: "SYS:standard",
            colorize: true,
        },
    },
});

const options: Options<IncomingMessage, ServerResponse<IncomingMessage>> = {
    logger,
    customLogLevel: (req, res, err?: Error) => {
        if (res.statusCode >= 500 || err) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
    },

    serializers: {
        req(req) {
            return {
                id: req.id,
                method: req.method,
                url: req.url,
                headers: req.headers,
            };
        },
        res(res) {
            return {
                statusCode: res.statusCode,
                statusMessage: res.body
            };
        },
    },
};

const loggerMiddleware = pinoHttp(options);

export { logger, loggerMiddleware };
