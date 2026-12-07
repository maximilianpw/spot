import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { CircleAlert } from "lucide-react";
import { z } from "zod";

import { ButtonLink } from "~/components/button-link";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { fetchApi } from "~/lib/api";
import { queryClient } from "~/lib/query-client";

const apiHomeSchema = z.object({
  name: z.string(),
  message: z.string(),
});

const apiHomeQuery = queryOptions({
  queryKey: ["api-home"],
  queryFn: ({ signal }) => fetchApi("/api", apiHomeSchema, signal),
});

export function meta() {
  return [{ title: "Exemple · Spot" }];
}

export async function clientLoader() {
  await queryClient.ensureQueryData(apiHomeQuery);
}

export default function Example() {
  const { data: apiHome } = useSuspenseQuery(apiHomeQuery);

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>
          <h1>Page d’exemple</h1>
        </CardTitle>
        <CardDescription>Données chargées depuis l’API.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>
          <span className="font-medium">{apiHome.name}</span> dit : {apiHome.message}
        </p>
      </CardContent>
      <CardFooter>
        <ButtonLink to="/" variant="outline">
          Retour à l’accueil
        </ButtonLink>
      </CardFooter>
    </Card>
  );
}

export function ErrorBoundary() {
  return (
    <div className="max-w-xl space-y-4">
      <Alert variant="destructive">
        <CircleAlert />
        <AlertTitle>Impossible de charger les données de l’API</AlertTitle>
        <AlertDescription>Le backend est-il lancé ?</AlertDescription>
      </Alert>
      <ButtonLink to="/" variant="outline">
        Retour à l’accueil
      </ButtonLink>
    </div>
  );
}
