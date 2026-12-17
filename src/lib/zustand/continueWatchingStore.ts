import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import type {EpisodeLink} from '../providers/types';
import {createZustandStorage} from '../storage/StorageService';

export interface ContinueWatchingItem {
  id: string;
  title: string;
  episodeTitle?: string;
  episode: EpisodeLink;
  type: string;
  poster?: string;
  background?: string;
  providerValue: string;
  infoUrl: string;
  position: number;
  duration: number;
  updatedAt: number;
}

interface ContinueWatchingState {
  items: ContinueWatchingItem[];
  upsertItem: (item: ContinueWatchingItem) => void;
  updateProgress: (id: string, position: number, duration: number) => void;
  removeItem: (id: string) => void;
  clearAll: () => void;
  importItems: (items: ContinueWatchingItem[]) => number;
}

const useContinueWatchingStore = create<ContinueWatchingState>()(
  persist(
    set => ({
      items: [],
      upsertItem: item =>
        set(state => ({
          items: [
            item,
            ...state.items.filter(existing => existing.id !== item.id),
          ]
            .sort((a, b) => b.updatedAt - a.updatedAt)
            .slice(0, 30),
        })),
      updateProgress: (id, position, duration) =>
        set(state => ({
          items: state.items
            .map(item =>
              item.id === id
                ? {...item, position, duration, updatedAt: Date.now()}
                : item,
            )
            .sort((a, b) => b.updatedAt - a.updatedAt),
        })),
      removeItem: id =>
        set(state => ({items: state.items.filter(item => item.id !== id)})),
      clearAll: () => set({items: []}),
      importItems: incoming => {
        let addedCount = 0;
        set(state => {
          const existingIds = new Set(state.items.map(i => i.id));
          const merged = [...state.items];
          for (const item of incoming) {
            if (!item?.id || !item?.title || !item?.providerValue) {
              continue;
            }
            if (!existingIds.has(item.id)) {
              existingIds.add(item.id);
              merged.push(item);
              addedCount += 1;
            }
          }
          return {
            items: merged
              .sort((a, b) => b.updatedAt - a.updatedAt)
              .slice(0, 30),
          };
        });
        return addedCount;
      },
    }),
    {
      name: 'continue-watching-storage',
      storage: createJSONStorage(() => createZustandStorage()),
    },
  ),
);

export default useContinueWatchingStore;
