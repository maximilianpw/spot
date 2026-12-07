import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { environmentSchema } from "./config/environment.ts";
import { HealthModule } from "./health/health.module.ts";
import { HomeModule } from "./home/home.module.ts";

@Module({
  imports: [
    ConfigModule.forRoot({ ignoreEnvFile: true, validationSchema: environmentSchema }),
    HealthModule,
    HomeModule,
  ],
})
export class AppModule {}
