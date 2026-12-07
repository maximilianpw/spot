import { Injectable } from "@nestjs/common";

export type Home = {
  name: string;
  message: string;
};

@Injectable()
export class HomeService {
  getHome(): Home {
    return { name: "SPOT", message: "Bienvenue sur l’API SPOT" };
  }
}
