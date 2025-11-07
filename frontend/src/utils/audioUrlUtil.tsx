export function getAudioUrl(audioBlob?: Blob | null): string | null {
  if (!audioBlob) return null;
  return URL.createObjectURL(audioBlob);
}