import { createFileRoute } from "@tanstack/react-router";
import { MyPage } from "../../screens/my/my-page";

export const Route = createFileRoute(
  "/_authenticated/my",
)({
  component: MyPage,
});