import {create} from 'zustand';
import {watchListStorage, WatchListItem} from '../storage';

// Reuse the WatchListItem interface from our storage
export type WatchList = WatchListItem;

interface WatchListStore {
  watchList: WatchList[];
  removeItem: (link: string) => void;
  addItem: (item: WatchList) => void;
  importItems: (items: WatchList[]) => number;
  // clearWatchList: () => void;
}

const useWatchListStore = create<WatchListStore>()(set => ({
  // Initialize from storage
  watchList: watchListStorage.getWatchList(),

  // Remove item using storage service
  removeItem: link => {
    const newWatchList = watchListStorage.removeFromWatchList(link);
    set({watchList: newWatchList});
  },

  // Add item using storage service
  addItem: item => {
    const newWatchList = watchListStorage.addToWatchList(item);
    set({watchList: newWatchList});
  },

  // Merge imported items into storage and state, returning number of newly added items
  importItems: items => {
    const {watchList: mergedList, addedCount} =
      watchListStorage.importWatchList(items);
    set({watchList: mergedList});
    return addedCount;
  },

  // Clear watchlist - commented out but updated to use storage service
  // clearWatchList: () => {
  //   const emptyList = watchListStorage.clearWatchList();
  //   set({watchList: emptyList});
  // },
}));

export default useWatchListStore;
