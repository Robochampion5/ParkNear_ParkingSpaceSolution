"use client";

import { Toaster } from 'sonner';

export function ToastProvider() {
  return (
    <Toaster
      theme="dark"
      position="top-right"
      toastOptions={{
        classNames: {
          toast: 'bg-card border border-border/60 shadow-lg text-foreground',
          description: 'text-sm text-muted-foreground',
          actionButton: 'bg-action-blue text-white hover:brightness-110',
          cancelButton: 'bg-muted text-foreground hover:bg-muted/80',
        },
        duration: 4000,
        style: {
          borderRadius: '1rem',
        },
      }}
    />
  );
}