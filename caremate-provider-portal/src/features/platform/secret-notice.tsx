'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';

export function SecretNotice({
  clientId,
  secret,
  detailHref,
}: {
  clientId: string;
  secret: string;
  detailHref?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copySecret() {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      toast.success('Secret copied');
    } catch {
      toast.error('Could not copy the secret');
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-warning bg-warning-light/40 p-4">
      <p className="text-sm font-medium text-foreground">Copy this secret now. It will not be shown again.</p>
      <div className="space-y-1">
        <p className="text-xs text-muted">Client ID</p>
        <p className="break-all font-mono text-sm">{clientId}</p>
      </div>
      <div className="space-y-1">
        <p className="text-xs text-muted">Client secret</p>
        <p className="break-all font-mono text-sm">{secret}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={copySecret}>
          {copied ? 'Copied' : 'Copy secret'}
        </Button>
        {detailHref ? (
          <ButtonLink href={detailHref} variant="outline">
            Open app
          </ButtonLink>
        ) : null}
      </div>
      <p className="text-xs text-muted">
        Store the secret on your server. The portal keeps only a hash.
        {detailHref ? (
          <>
            {' '}
            <Link href={detailHref} className="underline">
              View sample requests
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
