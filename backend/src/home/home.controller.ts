import { Controller, Get } from "@nestjs/common";

import { HomeService } from "./home.service.ts";
import type { Home } from "./home.service.ts";

@Controller()
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get()
  getHome(): Home {
    return this.homeService.getHome();
  }
}
