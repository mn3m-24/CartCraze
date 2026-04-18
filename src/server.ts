import connectToDb from "./config/db.js";
import env from "./config/env.js";
import logger from "./utils/logger.js";
import app from "./app.js";

async function startServer() {
    await connectToDb(env.DATABASE_URL);
    const port = env.PORT
    app.listen(port, () =>
        logger.info(`Listening on port ${port}...`),
    );
}

startServer();
