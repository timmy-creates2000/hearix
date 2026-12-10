import { Platform, Share } from 'react-native';

export type ShareResult = 'shared' | 'copied' | 'failed';

/** Share a text card, never the audio file. */
export async function shareText(title: string, text: string, url: string): Promise<ShareResult> {
  const message = `${text}\n${url}`;
  try {
    if (Platform.OS === 'web') {
      const nav = globalThis.navigator as Navigator & {
        share?: (data: { title: string; text: string; url: string }) => Promise<void>;
        clipboard?: { writeText: (value: string) => Promise<void> };
      };
      if (nav.share) {
        await nav.share({ title, text, url });
        return 'shared';
      }
      if (nav.clipboard) {
        await nav.clipboard.writeText(message);
        return 'copied';
      }
      return 'failed';
    }
    await Share.share({ title, message });
    return 'shared';
  } catch {
    return 'failed';
  }
}
