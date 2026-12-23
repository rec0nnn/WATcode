import { useEffect } from 'react';

export function useTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · WATcode` : 'WATcode: practice for UW CS courses';
  }, [title]);
}
