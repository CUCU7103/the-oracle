const STORAGE_KEY = 'oracle_device_fp';

// 브라우저 특성을 수집하여 SHA-256 해시 생성
async function generateFingerprint(): Promise<string> {
  const components = [
    navigator.userAgent,
    navigator.language,
    `${screen.width}x${screen.height}`,
    `${screen.colorDepth}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    navigator.hardwareConcurrency?.toString() ?? '',
  ];

  const raw = components.join('|');
  const encoded = new TextEncoder().encode(raw);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// localStorage에서 로드하거나 새로 생성
export async function getDeviceFingerprint(): Promise<string> {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return stored;

  const fp = await generateFingerprint();
  localStorage.setItem(STORAGE_KEY, fp);
  return fp;
}
