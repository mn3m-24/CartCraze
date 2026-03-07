import connectToDb from "./config/db.ts";
import env from "./config/env.js";
import logger from "./utils/logger.ts";
import app from "./app.ts";

async function startServer() {
    await connectToDb(env.DATABASE_URL);
    const port = env.PORT
    app.listen(port, () =>
        logger.info(`Listening on port ${port}...`),
    );
}

startServer();
