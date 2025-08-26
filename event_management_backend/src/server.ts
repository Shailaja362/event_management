import Hapi from "@hapi/hapi";
import { registerJwtGuard } from "./auth/guards";
import { authRoutes } from "./routes/auth";
import { eventRoutes } from "./routes/events";
import { loggerPlugin } from "./plugins/logger";
import { rateLimiterPlugin } from "./plugins/rateLimit";
import { registerRoute } from "./routes/registrations";
 

async function init() {
  const server = Hapi.server({
    port: 3000,
    host: "localhost",
    routes: {
      cors: {
        origin: ['*'],
        credentials: true,
        additionalHeaders: ['cache-control', 'x-requested-with'],
        additionalExposedHeaders: ['content-type']
      }
    }
  });

  registerJwtGuard(server);
  await server.register(loggerPlugin);
  await server.register(rateLimiterPlugin);
  server.route(authRoutes);
  server.route(eventRoutes);
  server.route(registerRoute);

  await server.start();
  console.log(`Server running on ${server.info.uri}`);
}

process.on("unhandledRejection", (err) => {
  process.exit(1);
});


init();
