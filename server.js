const { createHttpApp } = require("./src/http-app");

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "0.0.0.0";
const server = createHttpApp({ dataDir: process.env.DATA_DIR });

server.listen(PORT, HOST, () => {
  console.log("Rapid-Rugger demo is ready at http://" + HOST + ":" + PORT);
});

function stop(signal) {
  console.log(signal + " received; closing the HTTP server.");
  server.close((error) => {
    if (error) {
      console.error("Server shutdown failed:", error);
      process.exitCode = 1;
    }
  });
}

process.once("SIGINT", () => stop("SIGINT"));
process.once("SIGTERM", () => stop("SIGTERM"));

