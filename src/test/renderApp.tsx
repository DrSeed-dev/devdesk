import { render } from "@testing-library/react";
import App from "../App";

// Opens the whole app at a web address, with optional saved data already in
// the browser, exactly as if you had opened DevDesk there.
export function renderApp(path = "/", saved: Record<string, string> = {}) {
  for (const [key, value] of Object.entries(saved)) {
    localStorage.setItem(key, value);
  }

  window.history.pushState({}, "", path);

  return render(<App />);
}
