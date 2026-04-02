import { Routes } from "@angular/router";
import { authGuard } from "./core/guards/auth.guard";

export const routes: Routes = [
  { path: "", redirectTo: "/auth", pathMatch: "full" },
  {
    path: "auth",
    loadComponent: () =>
      import("./features/auth/auth.component").then((m) => m.AuthComponent),
  },
  {
    path: "home",
    loadComponent: () =>
      import("./features/home/home.component").then((m) => m.HomeComponent),
    canActivate: [authGuard],
  },
  { path: "**", redirectTo: "/auth" },
];
