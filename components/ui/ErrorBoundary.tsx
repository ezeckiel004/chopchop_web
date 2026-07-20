"use client";

import { Component, ReactNode } from "react";
import Link from "next/link";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[50vh] flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className="text-[64px] mb-4">💥</div>
            <h2 className="font-['Barlow_Condensed'] font-black text-2xl uppercase text-[#1A1A1A] dark:text-white mb-2">
              Une erreur est survenue
            </h2>
            <p className="text-gray-500 dark:text-gray-400 font-inter text-sm mb-6">
              {this.state.error?.message || "Une erreur inattendue s'est produite."}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-5 py-2.5 rounded-full bg-[#E8181B] text-white font-inter font-semibold text-sm cursor-pointer border-none hover:bg-[#c91517] transition-colors"
              >
                Réessayer
              </button>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-full bg-gray-100 dark:bg-[#2D2D2D] text-[#1A1A1A] dark:text-white font-inter font-semibold text-sm no-underline hover:bg-gray-200 dark:hover:bg-[#3D3D3D] transition-colors"
              >
                Retour à l&apos;accueil
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
