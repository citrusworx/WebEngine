import { createApp } from "./app.js";

const rawPort = process.env.PORT ?? "3011";
const port = Number(rawPort);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    console.error(`kiwiengine: PORT must be a TCP port, received "${rawPort}"`);
    process.exit(1);
}

createApp().listen(port, {
    host: process.env.HOST ?? "0.0.0.0",
    onListening: (boundPort) => {
        console.log(`kiwiengine serving on port ${boundPort}`);
    }
});
