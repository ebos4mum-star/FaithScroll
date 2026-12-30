import { shareText, type NativeFiles } from '../src/web/download';
import { isOnlineState, useOnline } from '../src/web/useOnline';
import { renderHook, act } from '@testing-library/react-native';

const fakeFiles = (over: Partial<NativeFiles> = {}): NativeFiles & { calls: string[] } => {
  const calls: string[] = [];
  return { calls, isSharingAvailable: async () => true, writeCacheFile: async (n, t) => { calls.push(`write:${n}:${t.length}`); return `file:///cache/${n}`; }, shareFile: async (u, m) => { calls.push(`share:${u}:${m}`); }, ...over };
};

describe('native file export (mocked expo-file-system / expo-sharing)', () => {
  it('writes a real file and opens the share sheet with it, so long backups are not truncated', async () => {
    const f = fakeFiles();
    const how = await shareText('t', 'x'.repeat(500_000), 'faithscroll-library.json', f, 'ios');
    expect(how).toBe('file');
    expect(f.calls).toEqual(['write:faithscroll-library.json:500000', 'share:file:///cache/faithscroll-library.json:application/json']);
  });
  it('uses a markdown MIME type for readable exports', async () => {
    const f = fakeFiles();
    await shareText('t', '# n', 'my-bible-notes.md', f, 'android');
    expect(f.calls[1]).toContain('text/markdown');
  });
  it('falls back to text sharing when file sharing is unavailable or fails', async () => {
    expect(await shareText('t', 'm', 'a.json', fakeFiles({ isSharingAvailable: async () => false }), 'ios')).not.toBe('file');
    expect(await shareText('t', 'm', 'a.json', fakeFiles({ writeCacheFile: async () => { throw new Error('disk'); } }), 'ios')).not.toBe('file');
  });
});

describe('native connectivity (mocked expo-network)', () => {
  it('maps OS state: offline only when explicitly disconnected or unreachable', () => {
    expect(isOnlineState({ isConnected: true, isInternetReachable: true })).toBe(true);
    expect(isOnlineState({})).toBe(true);
    expect(isOnlineState({ isConnected: false })).toBe(false);
    expect(isOnlineState({ isConnected: true, isInternetReachable: false })).toBe(false);
  });
  it('follows listener updates and unsubscribes', async () => {
    let cb: (s: { isConnected?: boolean }) => void = () => {};
    const remove = jest.fn();
    const backend = { getNetworkStateAsync: async () => ({ isConnected: true }), addNetworkStateListener: (l: typeof cb) => { cb = l; return { remove }; } };
    const { result, unmount } = await renderHook(() => useOnline('ios', backend));
    expect(result.current).toBe(true);
    await act(async () => cb({ isConnected: false }));
    expect(result.current).toBe(false);
    await unmount();
    expect(remove).toHaveBeenCalled();
  });
});
