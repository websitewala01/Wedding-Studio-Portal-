import React from "react";
import { createRoot } from "react-dom/client";
import FernlyDashboard from "../../components/ui/fernly-project-dashboard";

const mount = document.getElementById("fernly-admin-root");
if (mount) {
  createRoot(mount).render(
    <React.StrictMode>
      <FernlyDashboard accent="#6b1d2f" workspaceName="Royal Studio" userName="Studio Admin" theme="light" />
    </React.StrictMode>
  );
}
