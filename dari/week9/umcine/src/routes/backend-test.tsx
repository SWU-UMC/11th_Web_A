import { createFileRoute } from "@tanstack/react-router";
import { BackendApiTestPage } from "../screens/backend-api-test-page";

export const Route = createFileRoute("/backend-test")({
  component: BackendApiTestPage,
});