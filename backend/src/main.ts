import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module.ts";
import type { Environment } from "./config/environment.ts";
import { configureApp } from "./configure-app.ts";

const app = configureApp(await NestFactory.create(AppModule));

app.enableShutdownHooks();

const config = app.get<ConfigService<Environment, true>>(ConfigService);

await app.listen(config.get("PORT", { infer: true }), config.get("HOST", { infer: true }));

Logger.log(`Backend listening on ${await app.getUrl()}`, "Bootstrap");
