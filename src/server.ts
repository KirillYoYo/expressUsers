import { createServer } from "http";
import { createApp, prisma } from "./app";

const PORT = Number(process.env.PORT) || 3000;

async function main() {
  const app = createApp();

  const server = createServer(app);

  server.listen(PORT, () => {
    console.log(`HTTP server is running on http://localhost:${PORT}`);
    console.log(`Swagger available in: http://localhost:${PORT}/docs`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}, shutting down gracefully...`);
    try {
      await prisma.$disconnect();
      server.close(() => {
        console.log("HTTP server closed");
        process.exit(0);
      });
    } catch (error) {
      console.error("Error during shutdown", error);
      process.exit(1);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("Fatal error in server bootstrap", error);
  process.exit(1);
});
