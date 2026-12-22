import Button from "#/components/ui/Button.tsx";

interface ErrorAlertProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorAlert({ message, onRetry }: ErrorAlertProps) {
  return (
    <div
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      role="alert"
    >
      {message}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-2">
          تلاش مجدد
        </Button>
      )}
    </div>
  );
}
