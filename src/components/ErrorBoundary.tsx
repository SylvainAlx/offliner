import { Component, type ErrorInfo, type ReactNode } from "react";
import { userRepository } from "../services/userRepository";
import { useUser } from "../stores/userStore";
import { downloadJson, getBackupFileName } from "../utils/download";
import Button from "./ui/Button";
import Card from "./ui/Card";
import i18n from "i18next";

interface ErrorBoundaryProps {
  children?: ReactNode;
  /** Error raised before rendering (e.g. the local database could not be read). */
  initialError?: unknown;
}

interface ErrorBoundaryState {
  error: unknown;
  isConfirmingReset: boolean;
  feedback: string | null;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    error: this.props.initialError ?? null,
    isConfirmingReset: false,
    feedback: null,
  };

  static getDerivedStateFromError(error: unknown): Partial<ErrorBoundaryState> {
    return { error };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error("Offliner crashed:", error, info.componentStack);
  }

  private handleExportRawData = async () => {
    try {
      const data = await userRepository.exportSnapshot();
      if (data === null) {
        this.setState({ feedback: i18n.t("common:error.nothingToExport") });
        return;
      }
      downloadJson(data, getBackupFileName(i18n.t("common:files.rawData")));
      this.setState({ feedback: i18n.t("common:error.exported") });
    } catch {
      this.setState({ feedback: i18n.t("common:error.readError") });
    }
  };

  private handleReset = async () => {
    if (!this.state.isConfirmingReset) {
      this.setState({ isConfirmingReset: true });
      return;
    }
    await useUser.getState().resetAll();
    window.location.reload();
  };

  render() {
    if (this.state.error === null) return this.props.children;

    // A failure before rendering means the database itself is unavailable:
    // resetting it would be pointless and could hide a transient problem.
    const canRepairData = this.props.initialError === undefined;

    return (
      <main className="mx-auto flex min-h-screen w-[min(calc(100%-32px),560px)] items-center">
        <Card
          ariaLabel={i18n.t("common:error.aria")}
          title={i18n.t("common:error.title")}
          subtitle={
            canRepairData
              ? i18n.t("common:error.dataProblem")
              : i18n.t("common:error.storageProblem")
          }
        >
          <div className="grid w-full gap-2.25 [&>button]:w-full">
            <Button onClick={() => window.location.reload()}>{i18n.t("common:error.reload")}</Button>
            {canRepairData && (
              <>
                <Button
                  onClick={() => void this.handleExportRawData()}
                  color="var(--green-solid)"
                >
                  {i18n.t("common:error.exportRaw")}
                </Button>
                <Button
                  onClick={() => void this.handleReset()}
                  color="var(--red-solid)"
                >
                  {this.state.isConfirmingReset
                    ? i18n.t("common:error.confirmReset")
                    : i18n.t("common:error.reset")}
                </Button>
              </>
            )}
          </div>
          {this.state.feedback && (
            <p className="m-0 text-[0.8rem] text-(--gray-600)" role="status">
              {this.state.feedback}
            </p>
          )}
        </Card>
      </main>
    );
  }
}
