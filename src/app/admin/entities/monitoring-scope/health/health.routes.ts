import {Routes} from "@angular/router";
import {HealthCheckComponent} from "./pages/health-list-page/health.component";

export const healthRoutes: Routes = [
  {
    path: '',
    component: HealthCheckComponent,
  },
];
