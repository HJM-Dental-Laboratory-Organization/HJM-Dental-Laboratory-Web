import React, { ReactNode, ErrorInfo } from 'react'
import Alert from './Alert'

export interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    }
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    })

    // Log error details
    console.error('Error caught by ErrorBoundary:', error)
    console.error('Error info:', errorInfo)

    // Call optional error handler
    this.props.onError?.(error, errorInfo)
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <Alert
              type="error"
              title="Something went wrong"
              message="An unexpected error occurred. Please try refreshing the page or contact support if the problem persists."
              dismissible={false}
            />

            <div className="mt-6 space-y-4">
              <button
                onClick={this.handleReset}
                className="
                  w-full bg-dental-700 text-white font-medium py-2 px-4
                  rounded-lg hover:bg-dental-800 transition-colors
                  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-dental-700
                "
              >
                Try Again
              </button>

              <button
                onClick={() => window.location.reload()}
                className="
                  w-full bg-gray-200 text-gray-800 font-medium py-2 px-4
                  rounded-lg hover:bg-gray-300 transition-colors
                  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400
                "
              >
                Reload Page
              </button>
            </div>

            {typeof process !== 'undefined' &&
              process.env?.NODE_ENV === 'development' &&
              this.state.error && (
              <details className="mt-6 p-4 bg-gray-100 rounded-lg text-sm">
                <summary className="font-semibold cursor-pointer text-gray-700">
                  Error Details (Development Only)
                </summary>
                <pre className="mt-2 text-xs overflow-auto bg-gray-900 text-gray-100 p-2 rounded">
                  {this.state.error.toString()}
                  {'\n\n'}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
