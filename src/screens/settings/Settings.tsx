import {AnimatedAppText} from '../../components/ui/Text';
import {
  DevSettings,
  ToastAndroid,
  View,
  Pressable,
  ScrollView,
  StatusBar,
  Platform,
  Image,
  Linking,
} from 'react-native';
import React, {useCallback} from 'react';
import {
  settingsStorage,
  clearAllMMKVStorage,
} from '../../lib/storage';
import * as Updates from 'expo-updates';
import Constants from 'expo-constants';
import * as RNFS from '@dr.pogodin/react-native-fs';
import * as Application from 'expo-application';
import {notificationService} from '../../lib/services/Notification';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { BlurView } from 'expo-blur';
import {
  NativeStackScreenProps,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import {SettingsStackParamList, TabStackParamList} from '../../App';
import {MaterialIcons, Ionicons, MaterialCommunityIcons} from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
  Layout,
  useAnimatedScrollHandler,
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  interpolateColor,
} from 'react-native-reanimated';
import {useNavigation} from '@react-navigation/native';
import useNavigationPreferencesStore from '../../lib/zustand/navigationPreferencesStore';
import useContentStore from '../../lib/zustand/contentStore';
import useWatchListStore from '../../lib/zustand/watchListStore';
import useContinueWatchingStore from '../../lib/zustand/continueWatchingStore';
import DnsPreference from './components/DnsPreference';
import IconButton from '../../components/ui/IconButton';
import SettingsRow from '../../components/ui/SettingsRow';
import SettingsSection from '../../components/ui/SettingsSection';
import AppText from '../../components/ui/Text';
import SettingsSwitchRow from '../../components/ui/SettingsSwitchRow';
import LoadingIndicator from '../../components/ui/LoadingIndicator';
import {useM3Colors} from '../../theme/M3PaletteContext';
import {showAppDialog} from '../../lib/zustand/appDialogStore';
import {clearAppCache} from '../../lib/clearAppCache';
import SquareSettingsCard from '../../components/ui/SquareSettingsCard';
import AmbientBackground from '../../components/ui/AmbientBackground';
import {useInAppUpdateStore} from '../../lib/zustand/inAppUpdateStore';
import {APP_BRAND} from '../../lib/constants';
import {
  exportFullCinovaBackup,
  pickAndParseFullCinovaBackup,
} from '../../lib/services/watchlistBackup';
import {useT} from '../../lib/i18n';
import {MMKV} from '../../lib/Mmkv';

function compareVersions(localVersion: string, remoteVersion: string): boolean {
  try {
    const local = localVersion.split('.').map(Number);
    const remote = remoteVersion.split('.').map(Number);

    if (remote[0] > local[0]) return true;
    if (remote[0] < local[0]) return false;
    if (remote[1] > local[1]) return true;
    if (remote[1] < local[1]) return false;
    if (remote[2] > local[2]) return true;

    return false;
  } catch (error) {
    console.error('Invalid version format');
    return false;
  }
}

export const checkForUpdate = async (
  setUpdateLoading: React.Dispatch<React.SetStateAction<boolean>>,
  autoDownload: boolean,
  showToast: boolean = true,
) => {
  setUpdateLoading(true);
  try {
    const res = await fetch(APP_BRAND.latestReleaseApi);
    const data = await res.json();
    const localVersion = Application.nativeApplicationVersion;
    if (!data.tag_name) {
      throw new Error(data.message || 'No release found');
    }
    const cleanTag = data.tag_name.replace('v', '');
    if (compareVersions(localVersion || '', cleanTag)) {
      const apkAsset =
        data?.assets?.find(
          (asset: any) =>
            asset.name?.endsWith('.apk') &&
            asset.name?.toLowerCase().includes('arm64'),
        ) ||
        data?.assets?.find(
          (asset: any) =>
            asset.name?.endsWith('.apk') &&
            asset.name?.toLowerCase().includes('universal'),
        ) ||
        data?.assets?.find((asset: any) =>
          asset.name?.endsWith('.apk'),
        );

      if (!apkAsset) {
        showToast && ToastAndroid.show('File APK pembaruan belum tersedia', ToastAndroid.SHORT);
        setUpdateLoading(false);
        return;
      }

      showToast && ToastAndroid.show('Pembaruan baru tersedia', ToastAndroid.SHORT);
      useInAppUpdateStore.getState().promptUpdate({
        currentVersion: localVersion || '1.0.0',
        newVersion: cleanTag,
        releaseNotes: data.body || '',
        apkUrl: apkAsset.browser_download_url,
        apkName: apkAsset.name,
      });

      if (autoDownload) {
        useInAppUpdateStore.getState().startDownload();
      }
    } else {
      showToast && ToastAndroid.show('Aplikasi sudah versi terbaru', ToastAndroid.SHORT);
    }
  } catch (error) {
    showToast && ToastAndroid.show('Gagal memeriksa pembaruan', ToastAndroid.SHORT);
    console.log('Update error', error);
  }
  setUpdateLoading(false);
};

type Props = NativeStackScreenProps<SettingsStackParamList, 'Settings'>;

const Settings = ({navigation}: Props) => {
  const colors = useM3Colors();
  const {t, language, setLanguage, toggleLanguage} = useT();
  const hideDownloadsTab = useNavigationPreferencesStore(
    state => state.hideDownloadsTab,
  );
  const activeProvider = useContentStore(state => state.provider);
  const installedProvidersCount = useContentStore(
    state => state.installedProviders.length,
  );
  const watchList = useWatchListStore(state => state.watchList);
  const watchListCount = watchList.length;
  const importWatchListItems = useWatchListStore(state => state.importItems);
  const continueWatchingItems = useContinueWatchingStore(state => state.items);
  const continueWatchingCount = continueWatchingItems.length;
  const importContinueWatchingItems = useContinueWatchingStore(
    state => state.importItems,
  );
  const providerName = activeProvider?.display_name || activeProvider?.value || APP_BRAND.name;

  const scrollY = useSharedValue(0);
  const [updateLoading, setUpdateLoading] = React.useState(false);
  const [autoDownload, setAutoDownload] = React.useState(
    settingsStorage.isAutoDownloadEnabled(),
  );
  const [autoCheckUpdate, setAutoCheckUpdate] = React.useState<boolean>(
    settingsStorage.isAutoCheckUpdateEnabled(),
  );

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerTextStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(scrollY.value, [30, 60], [0, 1], Extrapolation.CLAMP),
      transform: [
        {
          translateY: interpolate(scrollY.value, [30, 60], [10, 0], Extrapolation.CLAMP),
        },
      ],
    };
  });

  const headerContainerStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: interpolateColor(
        scrollY.value,
        [30, 60],
        ['transparent', '#000000']
      ),
    };
  });

  const clearCacheHandler = useCallback(async () => {
    if (settingsStorage.isHapticFeedbackEnabled()) {
      ReactNativeHapticFeedback.trigger('virtualKey', {
        enableVibrateFallback: true,
        ignoreAndroidSystemSettings: false,
      });
    }
    await clearAppCache();
    ToastAndroid.show('App cache cleared', ToastAndroid.SHORT);
  }, []);

  const exportFullBackupHandler = useCallback(async () => {
    const searchHistory = MMKV.getArray<string>('searchHistory') || [];
    if (
      watchList.length === 0 &&
      continueWatchingItems.length === 0 &&
      searchHistory.length === 0
    ) {
      ToastAndroid.show('No data to back up yet', ToastAndroid.SHORT);
      return;
    }
    try {
      const result = await exportFullCinovaBackup({
        items: watchList,
        continueWatching: continueWatchingItems,
        searchHistory,
        language,
      });
      if (!result.canceled) {
        ToastAndroid.show(
          `Saved backup to ${result.fileName || 'JSON'}`,
          ToastAndroid.LONG,
        );
      }
    } catch (error: any) {
      showAppDialog({
        title: 'Backup failed',
        message: error?.message || 'Unable to export Cinova backup.',
        variant: 'error',
        actions: [{label: 'OK'}],
      });
    }
  }, [watchList, continueWatchingItems, language]);

  const importFullBackupHandler = useCallback(async () => {
    try {
      const result = await pickAndParseFullCinovaBackup();
      if (result.canceled) {
        return;
      }
      const addedWatchList = importWatchListItems(result.items);
      const addedContinue = importContinueWatchingItems(
        result.continueWatching,
      );
      if (result.searchHistory.length > 0) {
        const currentHistory = MMKV.getArray<string>('searchHistory') || [];
        const mergedHistory = Array.from(
          new Set([...result.searchHistory, ...currentHistory]),
        ).slice(0, 30);
        MMKV.setArray('searchHistory', mergedHistory);
      }
      if (result.preferences?.language) {
        setLanguage(result.preferences.language);
      }
      ToastAndroid.show(
        `Restored ${addedWatchList} watchlist & ${addedContinue} watching items`,
        ToastAndroid.LONG,
      );
    } catch (error: any) {
      showAppDialog({
        title: 'Restore failed',
        message: error?.message || 'Unable to restore Cinova backup.',
        variant: 'error',
        actions: [{label: 'OK'}],
      });
    }
  }, [importWatchListItems, importContinueWatchingItems, setLanguage]);

  const eraseAllLocalData = useCallback(async () => {
    clearAllMMKVStorage();
    if (Updates.isEnabled) {
      await Updates.reloadAsync();
      return;
    }
    DevSettings.reload('All MMKV storage erased');
  }, []);

  const confirmEraseAllLocalData = useCallback(() => {
    showAppDialog({
      title: 'Erase all local data?',
      message:
        'This permanently erases every Cinova MMKV store, including settings, installed provider data, Watchlist, Continue watching, download records, and cached state. This cannot be undone. Downloaded media files on disk are not deleted.',
      variant: 'error',
      actions: [
        {label: 'Cancel'},
        {
          label: 'Erase everything',
          variant: 'destructive',
          onPress: eraseAllLocalData,
        },
      ],
    });
  }, [eraseAllLocalData]);

  const AnimatedSection = ({
    delay,
    children,
  }: {
    delay: number;
    children: React.ReactNode;
  }) => (
    <Animated.View
      entering={FadeInDown.delay(delay).springify()}
      layout={Layout.springify()}>
      {children}
    </Animated.View>
  );

  return (
    <AmbientBackground>
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      
        {/* Sticky Top Header Bar */}
      <Animated.View 
        style={[{ 
          position: 'absolute', top: 0, left: 0, right: 0, 
          flexDirection: 'row', alignItems: 'center',
          paddingHorizontal: 20, 
          paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 20) + 5 : 45,
          paddingBottom: 15,
          zIndex: 10,
        }, headerContainerStyle]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable onPress={() => navigation.goBack()} style={({pressed}) => ({ opacity: pressed ? 0.7 : 1, padding: 4, marginLeft: -4 })}>
            <Ionicons name="arrow-back" size={28} color="#ffffff" />
          </Pressable>
          <AnimatedAppText style={[{ color: '#ffffff', fontSize: 20, marginLeft: 20 }, headerTextStyle]}>
            {t('settings')}
          </AnimatedAppText>
        </View>
      </Animated.View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        className="h-full w-full"
        showsVerticalScrollIndicator={false}
        bounces={true}
        overScrollMode="always"
        entering={FadeInUp.springify()}
        layout={Layout.springify()}
        contentContainerStyle={{
          paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 20) + 85 : 120, // Push content down below the sticky bar
          paddingBottom: 120,
          flexGrow: 1,
        }}>
        
        {/* Large Scrolling Header */}
        <View style={{ paddingHorizontal: 20, marginBottom: 24, marginTop: 10 }}>
          <AppText role="headlineLarge" style={{ color: '#ffffff', fontSize: 34 }}>
            {t('settings')}
          </AppText>
        </View>

        <View className="px-5">
          {/* Cinova Hero Header Card */}
          <AnimatedSection delay={50}>
            <Pressable
              onPress={() => {
                if (settingsStorage.isHapticFeedbackEnabled()) {
                  ReactNativeHapticFeedback.trigger('impactLight', {
                    enableVibrateFallback: true,
                    ignoreAndroidSystemSettings: false,
                  });
                }
                navigation.navigate('About');
              }}
              style={({pressed}) => ({
                opacity: pressed ? 0.92 : 1,
                transform: [{scale: pressed ? 0.985 : 1}],
                marginBottom: 24,
              })}>
              <View
                style={{
                  backgroundColor: '#232427',
                  borderRadius: 24,
                  padding: 20,
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.06)',
                }}>
                {/* Main branding row */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                  <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
                    {/* App Icon */}
                    <View
                      style={{
                        width: 52,
                        height: 52,
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 14,
                      }}>
                      <Image
                        source={require('../../../assets/icon_transparent.png')}
                        style={{width: 50, height: 50}}
                        resizeMode="contain"
                      />
                    </View>

                    {/* Title and Tagline */}
                    <View style={{flex: 1, justifyContent: 'center'}}>
                      <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        <AppText
                          role="titleLarge"
                          style={{
                            color: '#ffffff',
                            fontSize: 20,
                            fontWeight: '700',
                            letterSpacing: 0.2,
                          }}>
                          {APP_BRAND.name}
                        </AppText>
                        <View
                          style={{
                            marginLeft: 8,
                            backgroundColor: 'rgba(16, 185, 129, 0.15)',
                            paddingHorizontal: 7,
                            paddingVertical: 2,
                            borderRadius: 6,
                            borderWidth: 1,
                            borderColor: 'rgba(16, 185, 129, 0.3)',
                          }}>
                          <AppText
                            style={{
                              color: '#34D399',
                              fontSize: 10,
                              fontWeight: '700',
                              letterSpacing: 0.5,
                              textTransform: 'uppercase',
                            }}>
                            Active
                          </AppText>
                        </View>
                      </View>
                      <AppText
                        style={{
                          color: '#9CA3AF',
                          fontSize: 12,
                          marginTop: 4,
                          lineHeight: 16,
                        }}>
                        Your Cinematic Streaming Experience
                      </AppText>
                    </View>
                  </View>

                  {/* Navigation indicator */}
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: '#2e3036',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: 10,
                    }}>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="rgba(255, 255, 255, 0.7)"
                    />
                  </View>
                </View>

                {/* Subtle Divider */}
                <View
                  style={{
                    height: 1,
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    marginTop: 18,
                    marginBottom: 16,
                  }}
                />

                {/* Info Chips Row */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                  }}>
                  {/* Version Pill */}
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#2d3036',
                      borderRadius: 14,
                      paddingVertical: 9,
                      paddingHorizontal: 8,
                      borderWidth: 1,
                      borderColor: 'rgba(255, 255, 255, 0.04)',
                    }}>
                    <MaterialIcons
                      name="verified"
                      size={13}
                      color={colors.primary}
                      style={{marginRight: 5}}
                    />
                    <AppText
                      style={{
                        color: '#ffffff',
                        fontSize: 12,
                        fontWeight: '600',
                      }}>
                      v{Constants.expoConfig?.version || '1.1.0'}
                    </AppText>
                  </View>

                  {/* Arch Pill */}
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#2d3036',
                      borderRadius: 14,
                      paddingVertical: 9,
                      paddingHorizontal: 8,
                      borderWidth: 1,
                      borderColor: 'rgba(255, 255, 255, 0.04)',
                    }}>
                    <MaterialCommunityIcons
                      name="cpu-64-bit"
                      size={14}
                      color="#60A5FA"
                      style={{marginRight: 5}}
                    />
                    <AppText
                      style={{
                        color: '#ffffff',
                        fontSize: 12,
                        fontWeight: '600',
                      }}>
                      ARM64
                    </AppText>
                  </View>

                  {/* Provider Pill */}
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#2d3036',
                      borderRadius: 14,
                      paddingVertical: 9,
                      paddingHorizontal: 8,
                      borderWidth: 1,
                      borderColor: 'rgba(255, 255, 255, 0.04)',
                    }}>
                    <MaterialCommunityIcons
                      name="puzzle"
                      size={13}
                      color="#FBBF24"
                      style={{marginRight: 5}}
                    />
                    <AppText
                      numberOfLines={1}
                      style={{
                        color: '#ffffff',
                        fontSize: 12,
                        fontWeight: '600',
                      }}>
                      {providerName}
                    </AppText>
                  </View>
                </View>
              </View>
            </Pressable>
          </AnimatedSection>

          {/* Cinova Library Overview Stats */}
          <AnimatedSection delay={80}>
            <View
              style={{
                flexDirection: 'row',
                gap: 10,
                marginBottom: 20,
              }}>
              <Pressable
                onPress={() => {
                  const tabNav =
                    navigation.getParent<
                      NativeStackNavigationProp<TabStackParamList>
                    >();
                  tabNav?.navigate('WatchListStack');
                }}
                style={({pressed}) => ({
                  flex: 1,
                  backgroundColor: '#232427',
                  borderRadius: 18,
                  paddingVertical: 14,
                  paddingHorizontal: 10,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.06)',
                  opacity: pressed ? 0.85 : 1,
                })}>
                <AppText
                  role="titleLarge"
                  style={{color: '#ffffff', fontWeight: '700'}}>
                  {watchListCount}
                </AppText>
                <AppText
                  style={{color: '#9CA3AF', fontSize: 11, marginTop: 2}}>
                  Watchlist
                </AppText>
              </Pressable>

              <View
                style={{
                  flex: 1,
                  backgroundColor: '#232427',
                  borderRadius: 18,
                  paddingVertical: 14,
                  paddingHorizontal: 10,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.06)',
                }}>
                <AppText
                  role="titleLarge"
                  style={{color: '#ffffff', fontWeight: '700'}}>
                  {continueWatchingCount}
                </AppText>
                <AppText
                  style={{color: '#9CA3AF', fontSize: 11, marginTop: 2}}>
                  Watching
                </AppText>
              </View>

              <Pressable
                onPress={() => navigation.navigate('Extensions')}
                style={({pressed}) => ({
                  flex: 1,
                  backgroundColor: '#232427',
                  borderRadius: 18,
                  paddingVertical: 14,
                  paddingHorizontal: 10,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.06)',
                  opacity: pressed ? 0.85 : 1,
                })}>
                <AppText
                  role="titleLarge"
                  style={{color: '#ffffff', fontWeight: '700'}}>
                  {installedProvidersCount}
                </AppText>
                <AppText
                  style={{color: '#9CA3AF', fontSize: 11, marginTop: 2}}>
                  Providers
                </AppText>
              </Pressable>
            </View>
          </AnimatedSection>

          {/* 2x2 Grid */}
          <AnimatedSection delay={100}>
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
              <SquareSettingsCard
                title="Provider Manager"
                icon="puzzle-outline"
                onPress={() => navigation.navigate('Extensions')}
              />
              <SquareSettingsCard
                title="Appearance"
                icon="palette-outline"
                onPress={() => navigation.navigate('Appearance')}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
              <SquareSettingsCard
                title="Subtitle Style"
                icon="subtitles-outline"
                onPress={() => navigation.navigate('SubTitlesPreferences')}
              />
              <SquareSettingsCard
                title="Preferences"
                icon="tune-variant"
                onPress={() => navigation.navigate('Preferences')}
              />
            </View>
          </AnimatedSection>


          {/* Network Section */}
          <AnimatedSection delay={200}>
            <SettingsSection title="Network">
              <DnsPreference />
            </SettingsSection>
          </AnimatedSection>

          {/* Options Section */}
          <AnimatedSection delay={250}>
            {hideDownloadsTab && (
              <SettingsSection title="Downloads">
                <SettingsRow
                  title="Downloads"
                  icon="download-circle-outline"
                  divider={false}
                  onPress={() => navigation.navigate('DownloadsStack')}
                />
              </SettingsSection>
            )}
          </AnimatedSection>

          {/* Data Management section */}
          <AnimatedSection delay={300}>
            <SettingsSection title={t('dataManagement')}>
              <SettingsRow
                title={t('language')}
                description={`${t('languageDesc')} (${language === 'id' ? 'Bahasa Indonesia' : 'English'})`}
                icon="translate"
                onPress={toggleLanguage}
              />
              <SettingsRow
                title={t('exportFullBackup')}
                description={t('exportFullBackupDesc')}
                icon="export"
                onPress={exportFullBackupHandler}
              />
              <SettingsRow
                title={t('importFullBackup')}
                description={t('importFullBackupDesc')}
                icon="import"
                onPress={importFullBackupHandler}
              />
              <SettingsRow
                title={t('clearCache')}
                trailing={
                  <IconButton
                    icon="delete-outline"
                    label="Clear cache"
                    onPress={clearCacheHandler}
                  />
                }
              />
              <SettingsRow
                title={t('eraseLocalData')}
                description={t('eraseLocalData')}
                icon="delete-alert-outline"
                divider={false}
                onPress={confirmEraseAllLocalData}
              />
            </SettingsSection>
          </AnimatedSection>

          {/* About section */}
          <AnimatedSection delay={400}>
            <SettingsSection title="About">
              <SettingsRow
                title={`About ${APP_BRAND.name}`}
                icon="information-outline"
                divider={false}
                onPress={() => navigation.navigate('About')}
              />
            </SettingsSection>
          </AnimatedSection>
          
          {/* Updates Section */}
          <AnimatedSection delay={450}>
            <SettingsSection title="Updates">
              {!Constants.expoConfig?.extra?.isPlayStore && (
                <>
                  <SettingsSwitchRow
                    title="Auto install updates"
                    description="Download and install new releases automatically"
                    value={autoDownload}
                    onValueChange={next => {
                      setAutoDownload(next);
                      settingsStorage.setAutoDownloadEnabled(next);
                    }}
                  />
                  <SettingsSwitchRow
                    title="Check on startup"
                    description={`Look for a new release when ${APP_BRAND.name} opens`}
                    value={autoCheckUpdate}
                    onValueChange={next => {
                      setAutoCheckUpdate(next);
                      settingsStorage.setAutoCheckUpdateEnabled(next);
                    }}
                  />
                  <SettingsRow
                    title="Check for updates"
                    description="Compare this build with the latest release"
                    icon="update"
                    divider={false}
                    trailing={
                      updateLoading ? <LoadingIndicator size={14} /> : undefined
                    }
                    onPress={
                      updateLoading
                        ? undefined
                        : () => checkForUpdate(setUpdateLoading, autoDownload, true)
                    }
                  />
                </>
              )}
            </SettingsSection>
          </AnimatedSection>
        </View>
      </Animated.ScrollView>
    </View>
    </AmbientBackground>
  );
};

export default Settings;

