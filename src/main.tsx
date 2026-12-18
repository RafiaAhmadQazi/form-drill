import { createRoot } from "react-dom/client";
import SettingsForm from "./SettingsForm";

createRoot(document.getElementById("root")!).render(
  <SettingsForm onSave={(v) => console.log("saved", v)} />
);
