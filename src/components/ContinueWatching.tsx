import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useCallback, useMemo, useState} from 'react';
import {FlatList, Pressable, View} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import type {HomeStackParamList, RootStackParamList} from '../App';
import {useImageAccent} from '../lib/hooks/useImageAccent';
import {settingsStorage} from '../lib/storage';
import useContinueWatchingStore, {
  type ContinueWatchingItem,
} from '../lib/zustand/continueWatchingStore';
import {useM3Colors} from '../theme/M3PaletteContext';
import AppDialog from './AppDialog';
import MediaPosterCard from './MediaPosterCard';
import Button from './ui/Button';
import AppText from './ui/Text';

const formatRemainingTime = (positionSec: number, durationSec: number): string | null => {
  if (!durationSec || durationSec <= 0) {
    return null;
  }
  const remainingSec = Math.max(0, Math.floor(durationSec - positionSec));
  if (remainingSec < 60) {
    return '<1m left';
  }
  const totalMinutes = Math.ceil(remainingSec / 60);
  if (totalMinutes < 60) {
    return `${totalMinutes}m left`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours}h ${mins}m left` : `${hours}h left`;
};

interface ContinueWatchingCardProps {
  item: ContinueWatchingItem;
  onOpen: (item: ContinueWatchingItem) => void;
  onResume: (item: ContinueWatchingItem) => void;
  onRemove: (item: ContinueWatchingItem) => void;
}

const ContinueWatchingCard = ({
  item,
  onOpen,
  onResume,
  onRemove,
}: ContinueWatchingCardProps) => {
  const colors = useM3Colors();
  const poster = item.poster || item.background;
  const episodeTitle =
    item.episodeTitle ||
    (item.episode?.title && item.episode.title !== item.title
      ? item.episode.title
      : undefined);
  const remainingLabel = formatRemainingTime(item.position, item.duration);
  const subtitleText = [episodeTitle, remainingLabel].filter(Boolean).join(' • ');
  const progressColor = useImageAccent(poster, colors.primary);
  const progress =
    item.duration > 0
      ? Math.min(100, Math.max(0, (item.position / item.duration) * 100))
      : 0;

  return (
    <View style={{width: 124}}>
      <View style={{position: 'relative'}}>
        <MediaPosterCard
          title={item.title}
          subtitle={subtitleText || undefined}
          poster={poster}
          width={124}
          onPress={() => onOpen(item)}
          onLongPress={() => onRemove(item)}
        />
        {/* Direct Resume Play Button */}
        <Pressable
          onPress={() => onResume(item)}
          hitSlop={6}
          accessibilityLabel={`Resume ${item.title}`}
          style={({pressed}) => ({
            position: 'absolute',
            right: 8,
            top: 140,
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            elevation: 4,
            opacity: pressed ? 0.8 : 1,
          })}>
          <MaterialCommunityIcons
            name="play"
            size={20}
            color={colors.onPrimary}
          />
        </Pressable>
      </View>
      <View
        style={{
          backgroundColor: colors.surfaceContainerHighest,
          borderRadius: 2,
          height: 3,
          marginTop: 7,
          overflow: 'hidden',
        }}>
        <View
          style={{
            backgroundColor: progressColor,
            height: 3,
            width: `${progress}%`,
          }}
        />
      </View>
    </View>
  );
};

const ContinueWatching = () => {
  const colors = useM3Colors();
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const rootNavigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const storedItems = useContinueWatchingStore(state => state.items);
  const removeItem = useContinueWatchingStore(state => state.removeItem);
  const clearAll = useContinueWatchingStore(state => state.clearAll);
  const [itemToRemove, setItemToRemove] = useState<ContinueWatchingItem | null>(
    null,
  );
  const [confirmClearAllVisible, setConfirmClearAllVisible] = useState(false);

  const items = useMemo(
    () =>
      storedItems
        .filter(
          (item): item is ContinueWatchingItem => Boolean(item.providerValue),
        )
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [storedItems],
  );

  const openInfo = useCallback(
    (item: ContinueWatchingItem) => {
      navigation.navigate('Info', {
        link: item.infoUrl,
        provider: item.providerValue,
        poster: item.poster || item.background,
      });
    },
    [navigation],
  );

  const resumePlayback = useCallback(
    (item: ContinueWatchingItem) => {
      if (settingsStorage.isHapticFeedbackEnabled()) {
        ReactNativeHapticFeedback.trigger('effectClick', {
          enableVibrateFallback: true,
          ignoreAndroidSystemSettings: false,
        });
      }
      if (!item.episode?.link) {
        openInfo(item);
        return;
      }
      rootNavigation.navigate('Player', {
        linkIndex: 0,
        episodeList: [item.episode],
        type: item.type || 'movie',
        primaryTitle: item.title,
        secondaryTitle: item.episodeTitle,
        poster: {
          poster: item.poster,
          background: item.background,
        },
        providerValue: item.providerValue,
        infoUrl: item.infoUrl,
      });
    },
    [openInfo, rootNavigation],
  );

  const removeContinueWatchingItem = useCallback(
    (item: ContinueWatchingItem) => {
      if (settingsStorage.isHapticFeedbackEnabled()) {
        ReactNativeHapticFeedback.trigger('effectHeavyClick', {
          enableVibrateFallback: true,
          ignoreAndroidSystemSettings: false,
        });
      }
      setItemToRemove(item);
    },
    [],
  );

  const confirmRemove = useCallback(() => {
    if (itemToRemove) {
      removeItem(itemToRemove.id);
    }
  }, [itemToRemove, removeItem]);

  if (items.length === 0) {
    return null;
  }

  return (
    <View style={{gap: 14, marginTop: 28}}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
        }}>
        <AppText
          role="titleLargeEmphasized"
          style={{color: colors.onBackground}}>
          Continue watching
        </AppText>
        <Button
          compact
          variant="text"
          onPress={() => setConfirmClearAllVisible(true)}>
          Clear all
        </Button>
      </View>
      <FlatList
        horizontal
        data={items}
        keyExtractor={item => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{paddingHorizontal: 20}}
        ItemSeparatorComponent={() => <View style={{width: 14}} />}
        renderItem={({item}) => (
          <ContinueWatchingCard
            item={item}
            onOpen={openInfo}
            onResume={resumePlayback}
            onRemove={removeContinueWatchingItem}
          />
        )}
      />
      <AppDialog
        visible={itemToRemove !== null}
        title="Remove"
        message={
          itemToRemove
            ? `Remove ${itemToRemove.title} from Continue watching?`
            : ''
        }
        primary="Remove"
        variant="warning"
        onDismiss={() => setItemToRemove(null)}
        actions={[
          {label: 'Cancel'},
          {
            label: 'Remove',
            onPress: confirmRemove,
            variant: 'destructive',
          },
        ]}
      />
      <AppDialog
        visible={confirmClearAllVisible}
        title="Clear Continue watching?"
        message="This removes all titles from your Continue watching row."
        primary="Clear"
        variant="warning"
        onDismiss={() => setConfirmClearAllVisible(false)}
        actions={[
          {label: 'Cancel'},
          {
            label: 'Clear all',
            onPress: () => {
              clearAll();
              setConfirmClearAllVisible(false);
            },
            variant: 'destructive',
          },
        ]}
      />
    </View>
  );
};

export default ContinueWatching;
