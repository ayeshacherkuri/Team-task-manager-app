const mongoose = require("mongoose");
const { env } = require("./config/env");
const { createApp } = require("./app");

async function startServer() {
  await mongoose.connect(env.MONGODB_URI);

  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

module.exports = { startServer };

