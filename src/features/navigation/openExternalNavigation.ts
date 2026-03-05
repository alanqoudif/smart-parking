import { Linking, Platform } from 'react-native';
import { LatLng } from '../../types/parking';

export async function openExternalNavigation(target: LatLng): Promise<void> {
  const coordinates = `${target.latitude},${target.longitude}`;
  const iosUrl = `http://maps.apple.com/?daddr=${coordinates}&dirflg=d`;
  const androidUrl = `google.navigation:q=${coordinates}`;
  const webFallbackUrl = `https://www.google.com/maps/dir/?api=1&destination=${coordinates}`;

  const primary = Platform.OS === 'ios' ? iosUrl : androidUrl;

  const canOpenPrimary = await Linking.canOpenURL(primary);
  if (canOpenPrimary) {
    await Linking.openURL(primary);
    return;
  }

  await Linking.openURL(webFallbackUrl);
}
