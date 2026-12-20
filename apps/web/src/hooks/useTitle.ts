import { useEffect } from 'react';

export function useTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · Racket Practice` : 'Racket Practice';
  }, [title]);
}
