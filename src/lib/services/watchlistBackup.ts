import {Platform, Share} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import type {WatchListItem} from '../storage/WatchListStorage';
import type {ContinueWatchingItem} from '../zustand/continueWatchingStore';
import type {AppLanguage} from '../i18n';

export interface WatchListBackupPayload {
  app: 'Cinova';
  schemaVersion: 1;
  exportedAt: string;
  count: number;
  items: WatchListItem[];
}

export interface FullCinovaBackupPayload {
  app: 'Cinova';
  schemaVersion: 2;
  exportedAt: string;
  items: WatchListItem[];
  continueWatching: ContinueWatchingItem[];
  searchHistory: string[];
  preferences?: {
    language?: AppLanguage;
  };
}

export interface WatchListExportResult {
  canceled?: boolean;
  fileName?: string;
  uri?: string;
  count: number;
}

export interface WatchListImportResult {
  canceled?: boolean;
  items: WatchListItem[];
  fileName?: string;
}

export interface FullCinovaImportResult {
  canceled?: boolean;
  items: WatchListItem[];
  continueWatching: ContinueWatchingItem[];
  searchHistory: string[];
  preferences?: {
    language?: AppLanguage;
  };
  fileName?: string;
}

export const serializeWatchListBackup = (items: WatchListItem[]): string => {
  const payload: WatchListBackupPayload = {
    app: 'Cinova',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    count: items.length,
    items,
  };
  return JSON.stringify(payload, null, 2);
};

export const serializeFullCinovaBackup = (params: {
  items: WatchListItem[];
  continueWatching: ContinueWatchingItem[];
  searchHistory: string[];
  language?: AppLanguage;
}): string => {
  const payload: FullCinovaBackupPayload = {
    app: 'Cinova',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    items: params.items,
    continueWatching: params.continueWatching,
    searchHistory: params.searchHistory,
    preferences: params.language ? {language: params.language} : undefined,
  };
  return JSON.stringify(payload, null, 2);
};

const sanitizeWatchListArray = (rawItems: unknown[]): WatchListItem[] => {
  const validItems: WatchListItem[] = [];
  const seenLinks = new Set<string>();

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') {
      continue;
    }
    const candidate = entry as Partial<WatchListItem>;
    const title =
      typeof candidate.title === 'string' ? candidate.title.trim() : '';
    const link =
      typeof candidate.link === 'string' ? candidate.link.trim() : '';
    const provider =
      typeof candidate.provider === 'string' ? candidate.provider.trim() : '';
    const poster =
      typeof candidate.poster === 'string' ? candidate.poster.trim() : '';

    if (!title || !link || !provider || seenLinks.has(link)) {
      continue;
    }

    seenLinks.add(link);
    validItems.push({
      title,
      link,
      provider,
      poster,
      updatedAt:
        typeof candidate.updatedAt === 'number'
          ? candidate.updatedAt
          : Date.now(),
    });
  }

  return validItems;
};

export const parseWatchListBackup = (rawJson: string): WatchListItem[] => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON file. Please select a valid Cinova backup.');
  }

  const rawItems = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as {items?: unknown}).items)
      ? (parsed as {items: unknown[]}).items
      : null;

  if (!rawItems) {
    throw new Error(
      'Unsupported backup format. Expected a Cinova Watchlist JSON file.',
    );
  }

  return sanitizeWatchListArray(rawItems);
};

export const parseFullCinovaBackup = (
  rawJson: string,
): Omit<FullCinovaImportResult, 'canceled' | 'fileName'> => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON file. Please select a valid Cinova backup.');
  }

  if (Array.isArray(parsed)) {
    return {
      items: sanitizeWatchListArray(parsed),
      continueWatching: [],
      searchHistory: [],
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error(
      'Unsupported backup format. Expected a Cinova JSON backup file.',
    );
  }

  const obj = parsed as Record<string, unknown>;
  const items = Array.isArray(obj.items)
    ? sanitizeWatchListArray(obj.items)
    : [];

  const continueWatching: ContinueWatchingItem[] = Array.isArray(
    obj.continueWatching,
  )
    ? (obj.continueWatching.filter(
        entry =>
          entry &&
          typeof entry === 'object' &&
          typeof (entry as ContinueWatchingItem).id === 'string' &&
          typeof (entry as ContinueWatchingItem).title === 'string' &&
          typeof (entry as ContinueWatchingItem).providerValue === 'string',
      ) as ContinueWatchingItem[])
    : [];

  const searchHistory: string[] = Array.isArray(obj.searchHistory)
    ? Array.from(
        new Set(
          obj.searchHistory
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .map(s => s.trim()),
        ),
      ).slice(0, 30)
    : [];

  const prefsObj =
    obj.preferences && typeof obj.preferences === 'object'
      ? (obj.preferences as Record<string, unknown>)
      : undefined;
  const lang =
    prefsObj?.language === 'id' || prefsObj?.language === 'en'
      ? prefsObj.language
      : undefined;

  return {
    items,
    continueWatching,
    searchHistory,
    preferences: lang ? {language: lang} : undefined,
  };
};

const saveJsonWithPickerOrShare = async (
  jsonContent: string,
  fileName: string,
  count: number,
): Promise<WatchListExportResult> => {
  if (
    Platform.OS === 'android' &&
    FileSystem.StorageAccessFramework?.requestDirectoryPermissionsAsync
  ) {
    const permissions =
      await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!permissions.granted) {
      return {canceled: true, count};
    }

    const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
      permissions.directoryUri,
      fileName,
      'application/json',
    );
    await FileSystem.writeAsStringAsync(fileUri, jsonContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    return {
      canceled: false,
      fileName,
      uri: fileUri,
      count,
    };
  }

  const baseDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
  let fileUri: string | undefined;
  if (baseDir) {
    fileUri = `${baseDir}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, jsonContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });
  }

  await Share.share({
    title: fileName,
    message: jsonContent,
    url: fileUri,
  });

  return {
    canceled: false,
    fileName,
    uri: fileUri,
    count,
  };
};

const getBackupFileName = (prefix: string): string => {
  const dateStamp = new Date().toISOString().slice(0, 10);
  return `${prefix}-${dateStamp}.json`;
};

export const exportWatchListToJson = async (
  items: WatchListItem[],
): Promise<WatchListExportResult> => {
  const jsonContent = serializeWatchListBackup(items);
  const fileName = getBackupFileName('cinova-watchlist');
  return saveJsonWithPickerOrShare(jsonContent, fileName, items.length);
};

export const exportFullCinovaBackup = async (params: {
  items: WatchListItem[];
  continueWatching: ContinueWatchingItem[];
  searchHistory: string[];
  language?: AppLanguage;
}): Promise<WatchListExportResult> => {
  const jsonContent = serializeFullCinovaBackup(params);
  const fileName = getBackupFileName('cinova-full-backup');
  const totalCount =
    params.items.length +
    params.continueWatching.length +
    params.searchHistory.length;
  return saveJsonWithPickerOrShare(jsonContent, fileName, totalCount);
};

export const pickAndParseWatchListJson =
  async (): Promise<WatchListImportResult> => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      multiple: false,
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.[0]?.uri) {
      return {canceled: true, items: []};
    }

    const asset = result.assets[0];
    const content = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    const items = parseWatchListBackup(content);

    return {
      canceled: false,
      items,
      fileName: asset.name,
    };
  };

export const pickAndParseFullCinovaBackup =
  async (): Promise<FullCinovaImportResult> => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      multiple: false,
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.[0]?.uri) {
      return {
        canceled: true,
        items: [],
        continueWatching: [],
        searchHistory: [],
      };
    }

    const asset = result.assets[0];
    const content = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    const parsed = parseFullCinovaBackup(content);

    return {
      canceled: false,
      ...parsed,
      fileName: asset.name,
    };
  };
