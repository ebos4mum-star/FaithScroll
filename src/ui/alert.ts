import { Alert as NativeAlert, Platform, type AlertButton } from 'react-native';

/**
 * Cross-platform confirmation. React Native's Alert.alert does nothing in a browser, which would make every destructive action (delete account,
 * delete note, block, clear history) silently dead on the web. In a browser this uses the native window.confirm dialog.
 */
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]): void {
    if (Platform.OS !== 'web' || typeof window === 'undefined') { NativeAlert.alert(title, message, buttons); return; }
    const text = message ? `${title}\n\n${message}` : title;
    const action = buttons?.find((b) => b.style !== 'cancel');
    if (!action) { window.alert(text); return; }
    if (buttons!.length < 2) { window.alert(text); action.onPress?.(); return; }
    if (window.confirm(text)) action.onPress?.();
  },
};
