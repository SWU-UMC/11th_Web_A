import { createFileRoute } from "@tanstack/react-router";
import { MyPage } from "@/pages/my-page/my-page";

export const Route = createFileRoute("/(protected)/_authenticated/my_page/")({
  component: MyPage,
});
