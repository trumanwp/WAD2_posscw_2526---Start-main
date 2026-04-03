import { initDb } from "./models/_db.js";
import { app } from "./app.js";

export { app };

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 3000;
  initDb()
    .then(() => {
      const server = app.listen(PORT, () =>
        console.log(`Yoga booking running on http://localhost:${PORT}`)
      );
      server.on("error", (err) => {
        if (err.code === "EADDRINUSE") {
          console.error(
            `Port ${PORT} is already in use. Close the other terminal running the app, or use a different port, e.g.:\n` +
              `  PowerShell:  $env:PORT=3001; npm start\n` +
              `  cmd.exe:     set PORT=3001 && npm start`
          );
          process.exit(1);
        }
        throw err;
      });
    })
    .catch((err) => {
      console.error("Failed to start server:", err);
      process.exit(1);
    });
}
