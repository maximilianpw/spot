import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { ButtonLink } from "~/components/button-link";
import { Badge } from "~/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { queryClient } from "~/lib/query-client";

const apiOnlineQuery = queryOptions({
  queryKey: ["health"],
  queryFn: async ({ signal }) => {
    try {
      const response = await fetch("/api/health", { signal });

      return response.ok;
    } catch {
      return false;
    }
  },
});

export function meta() {
  return [{ title: "Spot" }];
}

export async function clientLoader() {
  await queryClient.ensureQueryData(apiOnlineQuery);
}

export default function Home() {
  const { data: apiOnline } = useSuspenseQuery(apiOnlineQuery);

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>
          <h1>Bienvenue sur SPOT</h1>
        </CardTitle>
        <CardDescription>Réservation de salles et d’espaces partagés.</CardDescription>
        <CardAction>
          <Badge variant={apiOnline ? "secondary" : "destructive"}>
            API {apiOnline ? "en ligne" : "hors ligne"}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardFooter>
        <ButtonLink to="/example">Voir la page d’exemple</ButtonLink>
      </CardFooter>
    </Card>
  );
}
