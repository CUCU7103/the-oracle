import { useState, useEffect } from 'react';
import { getDeviceFingerprint } from '../lib/fingerprint';

export function useFingerprint() {
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getDeviceFingerprint()
      .then(setFingerprint)
      .finally(() => setIsLoading(false));
  }, []);

  return { fingerprint, isLoading };
}
