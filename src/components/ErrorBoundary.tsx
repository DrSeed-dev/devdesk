import { Component, type ErrorInfo, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import Button from "./ui/Button";

type ErrorBoundaryProps = {
  children: ReactNode;
  // "panel" protects one box on the Desk. "page" is the last line of defence
  // around the whole app.
  variant: "page" | "panel";
};

type ErrorBoundaryState = {
  hasError: boolean;
};

// An error boundary catches a crash while a part of the screen is drawing
// itself, and shows a calm message there instead of letting the whole app go
// blank. (React only allows this to be written as a class.)
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("DevDesk caught an error:", error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.variant === "panel") {
      return (
        <div
          role="alert"
          className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 p-4 text-center dark:border-slate-700"
        >
          <TriangleAlert
            size={20}
            className="text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
            This panel hit a problem.
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Your saved data is untouched, and the rest of DevDesk still works.
          </p>
          <Button type="button" variant="ghost" onClick={this.handleRetry}>
            Try again
          </Button>
        </div>
      );
    }

    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-100 p-6 text-center text-slate-950 dark:bg-slate-950 dark:text-slate-100"
      >
        <TriangleAlert
          size={32}
          className="text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="max-w-md text-sm text-slate-600 dark:text-slate-300">
          DevDesk hit an unexpected problem. Your tasks, notes and other data
          are still saved on this device. Reloading usually fixes it.
        </p>
        <div className="flex gap-2">
          <Button type="button" onClick={() => window.location.reload()}>
            Reload DevDesk
          </Button>
          <Button type="button" variant="ghost" onClick={this.handleRetry}>
            Try again
          </Button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
