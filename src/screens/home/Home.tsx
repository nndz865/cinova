import {
  SafeAreaView,
  RefreshControl,
  View,
  Pressable,
  Dimensions,
  Linking,
} from 'react-native';
import AmbientBackground from '../../components/ui/AmbientBackground';
import Slider from '../../components/Slider';
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import HeroOptimized from '../../components/Hero';
import {mainStorage} from '../../lib/storage';
import useContentStore from '../../lib/zustand/contentStore';
import useHeroStore from '../../lib/zustand/herostore';
import {
  useHomePageData,
  getRandomHeroPost,
  clearHeroCache,
} from '../../lib/hooks/useHomePageData';
import ProviderDrawer from '../../components/ProviderDrawer';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {HomeStackParamList} from '../../App';
import {Drawer} from 'react-native-drawer-layout';
import {GestureHandlerRootView, ScrollView} from 'react-native-gesture-handler';
import {providerManager} from '../../lib/services/ProviderManager';
import {Catalog, Post} from '../../lib/providers/types';
import Tutorial from '../../components/Touturial';
import {QueryErrorBoundary} from '../../components/ErrorBoundary';
import {StatusBar} from 'expo-status-bar';
import AppText from '../../components/ui/Text';
import {useM3Colors} from '../../theme/M3PaletteContext';
import ContinueWatching from '../../components/ContinueWatching';
import StatusBarScrim from '../../components/ui/StatusBarScrim';
import FirstOpenProviderPopup from '../../components/FirstOpenProviderPopup';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MediaPosterCard from '../../components/MediaPosterCard';
import LoadingIndicator from '../../components/ui/LoadingIndicator';
import Button from '../../components/ui/Button';

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>;

interface GenreChipItem {
  title: string;
  filter: string;
  isCatalogFallback?: boolean;
}

const Home = ({navigation}: Props) => {
  const colors = useM3Colors();
  const [statusBarScrimVisible, setStatusBarScrimVisible] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Genre filter state
  const [providerGenres, setProviderGenres] = useState<Catalog[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<GenreChipItem | null>(null);
  const [genrePosts, setGenrePosts] = useState<Post[]>([]);
  const [isGenreLoading, setIsGenreLoading] = useState(false);
  const [genreError, setGenreError] = useState<string | null>(null);

  // Memoize static values
  const disableDrawer = useMemo(
    () => mainStorage.getBool('disableDrawer') || false,
    [],
  );

  const provider = useContentStore(state => state.provider);
  const installedProviders = useContentStore(state => state.installedProviders);
  const setHero = useHeroStore(state => state.setHero);

  // React Query for home page data with better error handling
  const {
    data: homeData = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useHomePageData({
    provider,
    enabled: !!(installedProviders?.length && provider?.value),
  });

  // Memoized scroll handler
  const handleScroll = useCallback((event: any) => {
    setStatusBarScrimVisible(event.nativeEvent.contentOffset.y > 12);
  }, []);

  // Stable hero post calculation - uses provider value for caching
  const heroPost = useMemo(() => {
    if (!homeData || homeData.length === 0) {
      return null;
    }
    return getRandomHeroPost(homeData, provider?.value);
  }, [homeData, provider?.value]);

  // Update hero only when hero post actually changes
  React.useEffect(() => {
    if (heroPost) {
      setHero(heroPost);
    } else {
      setHero({link: '', image: '', title: ''});
    }
  }, [heroPost, setHero]);

  // Optimized refresh handler
  const handleRefresh = useCallback(async () => {
    try {
      clearHeroCache(provider?.value);
      setSelectedGenre(null);
      await refetch();
    } catch (refreshError) {
      console.error('Error refreshing home data:', refreshError);
    }
  }, [refetch, provider?.value]);

  // Catalog & genres run in the provider sandbox, so they resolve asynchronously.
  const [skeletonCatalog, setSkeletonCatalog] = useState<Catalog[]>([]);

  useEffect(() => {
    setSelectedGenre(null);
    setGenrePosts([]);
    setGenreError(null);

    if (!provider?.value) {
      setSkeletonCatalog([]);
      setProviderGenres([]);
      return;
    }
    let cancelled = false;
    providerManager
      .getCatalog({providerValue: provider.value})
      .then(catalog => {
        if (!cancelled) {
          setSkeletonCatalog(catalog);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSkeletonCatalog([]);
        }
      });

    providerManager
      .getGenres({providerValue: provider.value})
      .then(genres => {
        if (!cancelled) {
          setProviderGenres(genres);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProviderGenres([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [provider?.value]);

  // Fetch posts when a remote provider genre chip is selected
  useEffect(() => {
    if (
      !selectedGenre ||
      selectedGenre.isCatalogFallback ||
      !provider?.value
    ) {
      setGenrePosts([]);
      setIsGenreLoading(false);
      setGenreError(null);
      return;
    }

    const controller = new AbortController();
    setIsGenreLoading(true);
    setGenreError(null);

    providerManager
      .getPosts({
        filter: selectedGenre.filter,
        page: 1,
        providerValue: provider.value,
        signal: controller.signal,
      })
      .then(posts => {
        if (!controller.signal.aborted) {
          setGenrePosts(posts);
          setIsGenreLoading(false);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setGenreError(err?.message || 'Failed to load genre');
          setGenrePosts([]);
          setIsGenreLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [selectedGenre, provider?.value]);

  // Build genre chips: prefer provider genres, fall back to home catalog sections
  const genreChips: GenreChipItem[] = useMemo(() => {
    if (providerGenres.length > 0) {
      return providerGenres.map(g => ({
        title: g.title,
        filter: g.filter,
        isCatalogFallback: false,
      }));
    }
    return homeData.map(section => ({
      title: section.title,
      filter: section.filter,
      isCatalogFallback: true,
    }));
  }, [providerGenres, homeData]);

  // Responsive grid sizing for selected genre posts
  const genreGridItemWidth = useMemo(() => {
    const screenWidth = Dimensions.get('window').width;
    const horizontalPadding = 16;
    const gap = 10;
    const cols = Math.max(
      3,
      Math.floor((screenWidth - horizontalPadding * 2 + gap) / (105 + gap)),
    );
    return (screenWidth - horizontalPadding * 2 - gap * (cols - 1)) / cols;
  }, []);

  // Memoized loading skeleton
  const loadingSliders = useMemo(
    () =>
      skeletonCatalog.map((item, index) => (
        <Slider
          isLoading={true}
          key={`loading-${item.filter}-${index}`}
          title={item.title}
          posts={[]}
          filter={item.filter}
        />
      )),
    [skeletonCatalog],
  );

  // Memoized content sliders (filtered if a local catalog chip is active)
  const contentSliders = useMemo(() => {
    const sections =
      selectedGenre?.isCatalogFallback
        ? homeData.filter(item => item.filter === selectedGenre.filter)
        : homeData;
    return sections.map((item, index) => (
      <Slider
        isLoading={false}
        key={`content-${item.filter}-${index}`}
        title={item.title}
        posts={item.Posts}
        filter={item.filter}
      />
    ));
  }, [homeData, selectedGenre]);

  // Memoized error message
  const errorComponent = useMemo(() => {
    if (!error && (isLoading || homeData.length > 0)) {
      return null;
    }

    return (
      <View className="m-4 min-h-64 flex-1 items-center justify-center rounded-3xl bg-m3-error-container p-4">
        <AppText
          role="titleMediumEmphasized"
          className="text-center text-m3-on-error-container">
          {error?.message || 'Failed to load content'}
        </AppText>
        <AppText
          role="bodyMedium"
          className="mt-1 text-center text-m3-on-error-container">
          Pull to refresh and try again
        </AppText>
      </View>
    );
  }, [error, isLoading, homeData.length]);

  // Early return for no providers
  if (
    !installedProviders ||
    installedProviders.length === 0 ||
    !provider?.value
  ) {
    return <Tutorial />;
  }

  return (
    <QueryErrorBoundary>
      <AmbientBackground>
        <FirstOpenProviderPopup />
        <GestureHandlerRootView style={{flex: 1}}>
          <StatusBarScrim visible={statusBarScrimVisible} />
          <SafeAreaView className="flex-1">
            <Drawer
              open={isDrawerOpen}
              onOpen={() => setIsDrawerOpen(true)}
              onClose={() => setIsDrawerOpen(false)}
              drawerPosition="left"
              drawerType="front"
              drawerStyle={{width: 200, backgroundColor: 'transparent'}}
              swipeEdgeWidth={disableDrawer ? 0 : 70}
              swipeEnabled={!disableDrawer}
              renderDrawerContent={() =>
                !disableDrawer ? (
                  <ProviderDrawer onClose={() => setIsDrawerOpen(false)} />
                ) : null
              }>
              <StatusBar style="light" />

              <ScrollView
                onScroll={handleScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{paddingBottom: 120}}
                refreshControl={
                  <RefreshControl
                    colors={[colors.primary]}
                    tintColor={colors.primary}
                    progressBackgroundColor={colors.surfaceContainer}
                    refreshing={isRefetching}
                    onRefresh={handleRefresh}
                  />
                }>
                <HeroOptimized
                  isDrawerOpen={isDrawerOpen}
                  onOpenDrawer={() => setIsDrawerOpen(true)}
                />

                {/* Cinova Genre / Category Filter Bar */}
                {genreChips.length > 0 && (
                  <View className="mt-3 mb-1">
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{
                        paddingHorizontal: 16,
                        gap: 8,
                        paddingVertical: 4,
                      }}>
                      <Pressable
                        onPress={() => setSelectedGenre(null)}
                        style={({pressed}) => ({
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: 14,
                          paddingVertical: 7,
                          borderRadius: 18,
                          backgroundColor:
                            selectedGenre === null
                              ? colors.primaryContainer
                              : colors.surfaceContainerLow,
                          borderWidth: 1,
                          borderColor:
                            selectedGenre === null
                              ? colors.primary
                              : colors.outlineVariant,
                          opacity: pressed ? 0.8 : 1,
                        })}>
                        <MaterialCommunityIcons
                          name="view-grid-outline"
                          size={14}
                          color={
                            selectedGenre === null
                              ? colors.onPrimaryContainer
                              : colors.onSurfaceVariant
                          }
                          style={{marginRight: 5}}
                        />
                        <AppText
                          role="labelMedium"
                          style={{
                            color:
                              selectedGenre === null
                                ? colors.onPrimaryContainer
                                : colors.onSurfaceVariant,
                          }}>
                          All
                        </AppText>
                      </Pressable>

                      {/* Quick Indonesian Horror & Movies shortcuts */}
                      <Pressable
                        onPress={() =>
                          Linking.openURL(
                            'https://cinova.loc.cc/watch.html?genre=Horor%20Indonesia',
                          )
                        }
                        style={({pressed}) => ({
                          paddingHorizontal: 14,
                          paddingVertical: 7,
                          borderRadius: 18,
                          backgroundColor: colors.surfaceContainerLow,
                          borderWidth: 1,
                          borderColor: colors.outlineVariant,
                          opacity: pressed ? 0.8 : 1,
                        })}>
                        <AppText
                          role="labelMedium"
                          style={{color: colors.onSurface}}>
                          🇮🇩 Horor Indonesia
                        </AppText>
                      </Pressable>

                      <Pressable
                        onPress={() =>
                          Linking.openURL(
                            'https://cinova.loc.cc/watch.html?genre=Film%20Indonesia',
                          )
                        }
                        style={({pressed}) => ({
                          paddingHorizontal: 14,
                          paddingVertical: 7,
                          borderRadius: 18,
                          backgroundColor: colors.surfaceContainerLow,
                          borderWidth: 1,
                          borderColor: colors.outlineVariant,
                          opacity: pressed ? 0.8 : 1,
                        })}>
                        <AppText
                          role="labelMedium"
                          style={{color: colors.onSurface}}>
                          🇮🇩 Film Indonesia
                        </AppText>
                      </Pressable>

                      {genreChips.map(genre => {
                        const isActive =
                          selectedGenre?.filter === genre.filter &&
                          selectedGenre?.title === genre.title;
                        return (
                          <Pressable
                            key={`${genre.title}-${genre.filter}`}
                            onPress={() =>
                              setSelectedGenre(isActive ? null : genre)
                            }
                            style={({pressed}) => ({
                              paddingHorizontal: 14,
                              paddingVertical: 7,
                              borderRadius: 18,
                              backgroundColor: isActive
                                ? colors.primaryContainer
                                : colors.surfaceContainerLow,
                              borderWidth: 1,
                              borderColor: isActive
                                ? colors.primary
                                : colors.outlineVariant,
                              opacity: pressed ? 0.8 : 1,
                            })}>
                            <AppText
                              role="labelMedium"
                              style={{
                                color: isActive
                                  ? colors.onPrimaryContainer
                                  : colors.onSurfaceVariant,
                              }}>
                              {genre.title}
                            </AppText>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  </View>
                )}

                {selectedGenre === null && <ContinueWatching />}

                {/* Filtered Remote Genre View vs Normal Catalog Sliders */}
                {selectedGenre && !selectedGenre.isCatalogFallback ? (
                  <View className="relative z-20 px-4 pt-3 pb-8">
                    <View className="flex-row items-center justify-between mb-3">
                      <AppText
                        role="titleLargeEmphasized"
                        style={{color: colors.onSurface}}>
                        {selectedGenre.title}
                      </AppText>
                      <Pressable
                        onPress={() =>
                          navigation.navigate('ScrollList', {
                            filter: selectedGenre.filter,
                            title: selectedGenre.title,
                            providerValue: provider.value,
                            isSearch: false,
                          })
                        }
                        style={({pressed}) => ({
                          flexDirection: 'row',
                          alignItems: 'center',
                          opacity: pressed ? 0.7 : 1,
                        })}>
                        <AppText
                          role="labelLarge"
                          style={{color: colors.primary, marginRight: 2}}>
                          See all
                        </AppText>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={18}
                          color={colors.primary}
                        />
                      </Pressable>
                    </View>

                    {isGenreLoading ? (
                      <View className="py-16 items-center justify-center">
                        <LoadingIndicator size={32} />
                        <AppText
                          role="bodyMedium"
                          style={{
                            color: colors.onSurfaceVariant,
                            marginTop: 12,
                          }}>
                          Loading {selectedGenre.title}...
                        </AppText>
                      </View>
                    ) : genreError || genrePosts.length === 0 ? (
                      <View className="py-12 items-center justify-center">
                        <MaterialCommunityIcons
                          name="movie-open-outline"
                          size={44}
                          color={colors.onSurfaceVariant}
                        />
                        <AppText
                          role="bodyLarge"
                          style={{
                            color: colors.onSurface,
                            marginTop: 10,
                            textAlign: 'center',
                          }}>
                          {genreError || `No titles found in ${selectedGenre.title}`}
                        </AppText>
                        <View className="mt-4">
                          <Button
                            compact
                            variant="tonal"
                            onPress={() => setSelectedGenre(null)}>
                            Back to All
                          </Button>
                        </View>
                      </View>
                    ) : (
                      <View
                        style={{
                          flexDirection: 'row',
                          flexWrap: 'wrap',
                          gap: 10,
                        }}>
                        {genrePosts.map((post, idx) => (
                          <MediaPosterCard
                            key={`${post.link}-${idx}`}
                            title={post.title}
                            poster={post.image}
                            width={genreGridItemWidth}
                            onPress={() =>
                              navigation.navigate('Info', {
                                link: post.link,
                                provider: provider.value,
                                poster: post.image,
                              })
                            }
                          />
                        ))}
                      </View>
                    )}
                  </View>
                ) : (
                  <View className="relative z-20 pb-8">
                    {isLoading ? loadingSliders : contentSliders}
                    {errorComponent}
                  </View>
                )}

                <View className="h-8" />
              </ScrollView>
            </Drawer>
          </SafeAreaView>
        </GestureHandlerRootView>
      </AmbientBackground>
    </QueryErrorBoundary>
  );
};

export default React.memo(Home);
