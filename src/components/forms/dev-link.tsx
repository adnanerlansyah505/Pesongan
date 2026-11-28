import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

/**
 * Renders a clickable verification / reset link when the server is running in
 * development with ALLOW_DEV_EMAIL_PREVIEW=true. Renders nothing otherwise.
 */
export function DevEmailLink({ url, label }: { url?: string | null; label: string }) {
  if (!url) return null;

  return (
    <Alert variant="warning">
      <AlertTitle>Mode pengembangan</AlertTitle>
      <AlertDescription>
        {label}
        <a
          href={url}
          className="text-primary mt-1 block font-medium break-all underline underline-offset-2"
        >
          {url}
        </a>
      </AlertDescription>
    </Alert>
  );
}
