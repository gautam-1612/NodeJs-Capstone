import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";

const app = createApp();

const PORT = env.PORT || 3000;

app.listen(PORT, () => {
    logger.info(`Server is running on port http://localhost:${PORT}`);
});