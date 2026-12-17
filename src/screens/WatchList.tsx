import {
  View,
  Platform,
  Dimensions,
  FlatList,
  Pressable,
  ScrollView,
  ToastAndroid,
} from 'react-native';
import React, {useMemo, useState, useCallback} from 'react';
import {useNavigation} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {TabStackParamList, WatchListStackParamList} from '../App';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import useWatchListStore from '../lib/zustand/watchListStore';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {StatusBar} from 'expo-status-bar';
import MediaPosterCard from '../components/MediaPosterCard';
import AppText from '../components/ui/Text';
import Button from '../components/ui/Button';
import SearchField from '../components/ui/SearchField';
import {useM3Colors} from '../theme/M3PaletteContext';
import type {WatchListItem} from '../lib/storage';
import AmbientBackground from '../components/ui/AmbientBackground';
import {showAppDialog} from '../lib/zustand/appDialogStore';
import {
  exportWatchListToJson,
  pickAndParseWatchListJson,
} from '../lib/services/watchlistBackup';

type SortOption = 'recent' | 'az' | 'za';

const SORT_OPTIONS: {key: SortOption; label: string; icon: string}[] = [
  {key: 'recent', label: 'Recent', icon: 'clock-outline'},
  {key: 'az', label: 'A–Z', icon: 'sort-alphabetical-ascending'},
  {key: 'za', label: 'Z–A', icon: 'sort-alphabetical-descending'},
];

const WatchList = () => {
  const colors = useM3Colors();
  const navigation =
    useNavigation<NativeStackNavigationProp<WatchListStackParamList>>();
  const watchList = useWatchListStore(state => state.watchList);
  const removeItem = useWatchListStore(state => state.removeItem);
  const importItems = useWatchListStore(state => state.importItems);

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [manageMode, setManageMode] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);

  // Extract unique providers present in the watchlist
  const providers = useMemo(() => {
    const unique = Array.from(
      new Set(watchList.map(item => item.provider).filter(Boolean)),
    );
    return unique;
  }, [watchList]);

  // Filtered and sorted watchlist
  const filteredWatchList = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let items = watchList.filter(item => {
      const matchesProvider =
        selectedProvider === 'all' || item.provider === selectedProvider;
      const matchesQuery =
        !normalizedQuery ||
        item.title.toLowerCase().includes(normalizedQuery);
      return matchesProvider && matchesQuery;
    });

    if (sortBy === 'az') {
      items = [...items].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'za') {
      items = [...items].sort((a, b) => b.title.localeCompare(a.title));
    }
    return items;
  }, [watchList, query, selectedProvider, sortBy]);

  const handleRemoveItem = useCallback(
    (item: WatchListItem) => {
      removeItem(item.link);
      if (Platform.OS === 'android') {
        ToastAndroid.show(
          `Removed "${item.title}" from Watchlist`,
          ToastAndroid.SHORT,
        );
      }
    },
    [removeItem],
  );

  const confirmRemoveItem = useCallback(
    (item: WatchListItem) => {
      showAppDialog({
        title: 'Remove from Watchlist?',
        message: `Remove "${item.title}" from your Cinova Watchlist?`,
        actions: [
          {label: 'Cancel'},
          {
            label: 'Remove',
            variant: 'destructive',
            onPress: () => handleRemoveItem(item),
          },
        ],
      });
    },
    [handleRemoveItem],
  );

  const navigateToExplore = useCallback(() => {
    const tabNav =
      navigation.getParent<BottomTabNavigationProp<TabStackParamList>>();
    if (tabNav) {
      tabNav.navigate('HomeStack');
    }
  }, [navigation]);

  const handleExportWatchList = useCallback(async () => {
    if (watchList.length === 0) {
      if (Platform.OS === 'android') {
        ToastAndroid.show('Watchlist is empty', ToastAndroid.SHORT);
      }
      return;
    }
    setIsBackingUp(true);
    try {
      const result = await exportWatchListToJson(watchList);
      if (!result.canceled && Platform.OS === 'android') {
        ToastAndroid.show(
          `Exported ${result.count} titles to ${result.fileName || 'JSON'}`,
          ToastAndroid.LONG,
        );
      }
    } catch (error: any) {
      showAppDialog({
        title: 'Export failed',
        message: error?.message || 'Unable to export Watchlist backup.',
        variant: 'error',
        actions: [{label: 'OK'}],
      });
    } finally {
      setIsBackingUp(false);
    }
  }, [watchList]);

  const handleImportWatchList = useCallback(async () => {
    setIsBackingUp(true);
    try {
      const result = await pickAndParseWatchListJson();
      if (result.canceled) {
        return;
      }
      if (result.items.length === 0) {
        showAppDialog({
          title: 'No valid titles found',
          message:
            'The selected JSON file did not contain any valid Watchlist items.',
          actions: [{label: 'OK'}],
        });
        return;
      }
      const addedCount = importItems(result.items);
      if (Platform.OS === 'android') {
        ToastAndroid.show(
          addedCount > 0
            ? `Imported ${addedCount} new ${addedCount === 1 ? 'title' : 'titles'}`
            : 'All titles from backup are already in your Watchlist',
          ToastAndroid.LONG,
        );
      }
    } catch (error: any) {
      showAppDialog({
        title: 'Import failed',
        message: error?.message || 'Unable to import Watchlist backup.',
        variant: 'error',
        actions: [{label: 'OK'}],
      });
    } finally {
      setIsBackingUp(false);
    }
  }, [importItems]);

  // Calculate how many items can fit per row
  const screenWidth = Dimensions.get('window').width;
  const containerPadding = 12; // from the px-3 class (3*4=12)
  const itemSpacing = 10;

  // Available width for the grid
  const availableWidth = screenWidth - containerPadding * 2;

  // Determine number of columns and adjusted item width
  const numColumns = Math.max(
    2,
    Math.floor((availableWidth + itemSpacing) / (100 + itemSpacing)),
  );

  // Calculate the actual item width to fill the space exactly
  const itemWidth =
    (availableWidth - itemSpacing * (numColumns - 1)) / numColumns;

  // Render each grid item
  const renderItem = ({item, index}: {item: WatchListItem; index: number}) => (
    <View style={{position: 'relative', width: itemWidth}}>
      <MediaPosterCard
        key={item.link + index}
        title={item.title}
        poster={item.poster}
        width={itemWidth}
        onPress={() => {
          if (manageMode) {
            handleRemoveItem(item);
            return;
          }
          navigation.navigate('Info', {
            link: item.link,
            provider: item.provider,
            poster: item.poster,
          });
        }}
        onLongPress={() => confirmRemoveItem(item)}
      />
      {manageMode && (
        <Pressable
          onPress={() => handleRemoveItem(item)}
          hitSlop={8}
          accessibilityLabel={`Remove ${item.title}`}
          style={{
            position: 'absolute',
            top: 6,
            right: 6,
            width: 26,
            height: 26,
            borderRadius: 13,
            backgroundColor: colors.error,
            alignItems: 'center',
            justifyContent: 'center',
            elevation: 4,
          }}>
          <MaterialCommunityIcons
            name="close"
            size={15}
            color={colors.onError}
          />
        </Pressable>
      )}
    </View>
  );

  return (
    <AmbientBackground>
      <View className="flex-1 items-center justify-center">
        <StatusBar />

        <View
          className="w-full"
          style={{
            paddingTop: Platform.OS === 'android' ? 15 : 0,
          }}
        />

        <View className="flex-1 w-full px-3">
          {/* Header Row */}
          <View className="flex-row items-center justify-between mt-4 mb-3 px-1">
            <View>
              <AppText
                role="headlineLargeEmphasized"
                className="text-m3-on-background">
                Watchlist
              </AppText>
              {watchList.length > 0 && (
                <AppText
                  role="bodySmall"
                  style={{color: colors.onSurfaceVariant, marginTop: 2}}>
                  {filteredWatchList.length} of {watchList.length}{' '}
                  {watchList.length === 1 ? 'title' : 'titles'} saved
                </AppText>
              )}
            </View>

            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={handleImportWatchList}
                disabled={isBackingUp}
                accessibilityLabel="Import Watchlist JSON"
                style={({pressed}) => ({
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: colors.surfaceContainerHigh,
                  opacity: pressed || isBackingUp ? 0.65 : 1,
                })}>
                <MaterialCommunityIcons
                  name="import"
                  size={18}
                  color={colors.onSurface}
                />
              </Pressable>

              {watchList.length > 0 && (
                <>
                  <Pressable
                    onPress={handleExportWatchList}
                    disabled={isBackingUp}
                    accessibilityLabel="Export Watchlist JSON"
                    style={({pressed}) => ({
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: colors.surfaceContainerHigh,
                      opacity: pressed || isBackingUp ? 0.65 : 1,
                    })}>
                    <MaterialCommunityIcons
                      name="export"
                      size={18}
                      color={colors.onSurface}
                    />
                  </Pressable>

                  <Pressable
                    onPress={() => setManageMode(prev => !prev)}
                    style={({pressed}) => ({
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 20,
                      backgroundColor: manageMode
                        ? colors.errorContainer
                        : colors.surfaceContainerHigh,
                      opacity: pressed ? 0.8 : 1,
                    })}>
                    <MaterialCommunityIcons
                      name={manageMode ? 'check' : 'playlist-edit'}
                      size={16}
                      color={
                        manageMode
                          ? colors.onErrorContainer
                          : colors.onSurface
                      }
                      style={{marginRight: 6}}
                    />
                    <AppText
                      role="labelMedium"
                      style={{
                        color: manageMode
                          ? colors.onErrorContainer
                          : colors.onSurface,
                      }}>
                      {manageMode ? 'Done' : 'Manage'}
                    </AppText>
                  </Pressable>
                </>
              )}
            </View>
          </View>

          {/* Search & Sort Controls (visible when watchlist has items) */}
          {watchList.length > 0 && (
            <View className="mb-3">
              <SearchField
                value={query}
                onChangeText={setQuery}
                onSubmit={setQuery}
                placeholder="Filter watchlist..."
              />

              {/* Sort & Provider Chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  gap: 8,
                  paddingTop: 10,
                  paddingBottom: 2,
                }}>
                {SORT_OPTIONS.map(option => {
                  const active = sortBy === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => setSortBy(option.key)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 16,
                        backgroundColor: active
                          ? colors.primaryContainer
                          : colors.surfaceContainerLow,
                        borderWidth: 1,
                        borderColor: active
                          ? colors.primary
                          : colors.outlineVariant,
                      }}>
                      <MaterialCommunityIcons
                        name={option.icon as any}
                        size={14}
                        color={
                          active
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant
                        }
                        style={{marginRight: 5}}
                      />
                      <AppText
                        role="labelMedium"
                        style={{
                          color: active
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant,
                        }}>
                        {option.label}
                      </AppText>
                    </Pressable>
                  );
                })}

                {providers.length > 1 && (
                  <>
                    <View
                      style={{
                        width: 1,
                        height: 22,
                        alignSelf: 'center',
                        backgroundColor: colors.outlineVariant,
                        marginHorizontal: 2,
                      }}
                    />
                    <Pressable
                      onPress={() => setSelectedProvider('all')}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 16,
                        backgroundColor:
                          selectedProvider === 'all'
                            ? colors.secondaryContainer
                            : colors.surfaceContainerLow,
                      }}>
                      <AppText
                        role="labelMedium"
                        style={{
                          color:
                            selectedProvider === 'all'
                              ? colors.onSecondaryContainer
                              : colors.onSurfaceVariant,
                        }}>
                        All Sources
                      </AppText>
                    </Pressable>
                    {providers.map(prov => {
                      const active = selectedProvider === prov;
                      const label =
                        prov === 'valorafilm' ? 'Cinova' : prov;
                      return (
                        <Pressable
                          key={prov}
                          onPress={() => setSelectedProvider(prov)}
                          style={{
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 16,
                            backgroundColor: active
                              ? colors.secondaryContainer
                              : colors.surfaceContainerLow,
                          }}>
                          <AppText
                            role="labelMedium"
                            style={{
                              color: active
                                ? colors.onSecondaryContainer
                                : colors.onSurfaceVariant,
                            }}>
                            {label}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </>
                )}
              </ScrollView>
            </View>
          )}

          {watchList.length > 0 ? (
            filteredWatchList.length > 0 ? (
              <FlatList
                data={filteredWatchList}
                renderItem={renderItem}
                keyExtractor={(item, index) => item.link + index}
                numColumns={numColumns}
                columnWrapperStyle={{
                  gap: itemSpacing,
                  justifyContent: 'flex-start',
                }}
                contentContainerStyle={{
                  paddingBottom: 120,
                  gap: 12,
                }}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View className="flex-1 items-center justify-center pb-24">
                <MaterialCommunityIcons
                  name="filter-off-outline"
                  size={56}
                  color={colors.onSurfaceVariant}
                />
                <AppText
                  role="titleMedium"
                  className="mt-3 text-center text-m3-on-surface">
                  No matching titles
                </AppText>
                <AppText
                  role="bodyMedium"
                  className="mt-1 mb-4 text-center text-m3-on-surface-variant">
                  Try clearing your search or source filter
                </AppText>
                <Button
                  compact
                  variant="tonal"
                  onPress={() => {
                    setQuery('');
                    setSelectedProvider('all');
                  }}>
                  Reset filters
                </Button>
              </View>
            )
          ) : (
            <View className="flex-1 items-center justify-center pb-20 px-6">
              <View
                style={{
                  backgroundColor: colors.secondaryContainer,
                  borderRadius: 28,
                  padding: 24,
                  marginBottom: 20,
                }}>
                <MaterialCommunityIcons
                  name="bookmark-plus-outline"
                  size={44}
                  color={colors.onSecondaryContainer}
                />
              </View>
              <AppText
                role="titleLarge"
                className="text-center text-m3-on-surface">
                Your Cinova watchlist is empty
              </AppText>
              <AppText
                role="bodyMedium"
                className="mt-2 mb-6 text-center text-m3-on-surface-variant">
                Save movies and series while browsing to keep track of what to
                watch next.
              </AppText>
              <View className="flex-row items-center gap-3">
                <Button variant="filled" onPress={navigateToExplore}>
                  Explore Movies
                </Button>
                <Button
                  variant="tonal"
                  onPress={handleImportWatchList}
                  disabled={isBackingUp}>
                  Import JSON
                </Button>
              </View>
            </View>
          )}
        </View>
      </View>
    </AmbientBackground>
  );
};

export default WatchList;
