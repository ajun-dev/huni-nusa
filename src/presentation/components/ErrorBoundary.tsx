import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("HuniNusa ErrorBoundary:", error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
          <h1 className="text-xl font-bold text-[#191816]">
            Terjadi gangguan tampilan
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Halaman mengalami kendala tak terduga. Muat ulang untuk kembali ke katalog
            hunian.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 min-h-11 rounded-xl bg-[#234E3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3C30]"
          >
            Muat Ulang Halaman
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
