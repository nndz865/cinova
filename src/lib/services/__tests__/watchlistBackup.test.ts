jest.mock('react-native', () => ({
  Platform: {OS: 'android'},
  Share: {share: jest.fn()},
}));

jest.mock('expo-file-system/legacy', () => ({
  StorageAccessFramework: {},
  EncodingType: {UTF8: 'utf8'},
  documentDirectory: 'file:///docs/',
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
}));

jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(),
}));

import {
  serializeWatchListBackup,
  parseWatchListBackup,
  serializeFullCinovaBackup,
  parseFullCinovaBackup,
} from '../watchlistBackup';

describe('watchlistBackup', () => {
  const sampleItems = [
    {
      title: 'Inception',
      link: 'https://example.com/inception',
      provider: 'cinova',
      poster: 'https://example.com/inception.jpg',
      updatedAt: 1700000000000,
    },
    {
      title: 'Interstellar',
      link: 'https://example.com/interstellar',
      provider: 'cinova',
      poster: 'https://example.com/interstellar.jpg',
      updatedAt: 1700000001000,
    },
  ];

  it('serializes and parses v1 Watchlist backup cleanly', () => {
    const json = serializeWatchListBackup(sampleItems);
    const parsedObj = JSON.parse(json);

    expect(parsedObj.app).toBe('Cinova');
    expect(parsedObj.schemaVersion).toBe(1);
    expect(parsedObj.count).toBe(2);

    const items = parseWatchListBackup(json);
    expect(items).toHaveLength(2);
    expect(items[0].title).toBe('Inception');
    expect(items[1].link).toBe('https://example.com/interstellar');
  });

  it('deduplicates links and ignores invalid entries when parsing', () => {
    const raw = JSON.stringify([
      sampleItems[0],
      sampleItems[0],
      {title: 'Missing link', provider: 'cinova'},
      null,
      sampleItems[1],
    ]);

    const items = parseWatchListBackup(raw);
    expect(items).toHaveLength(2);
  });

  it('throws on invalid JSON or unsupported structure', () => {
    expect(() => parseWatchListBackup('{bad json')).toThrow(/Invalid JSON/);
    expect(() => parseWatchListBackup(JSON.stringify({foo: 'bar'}))).toThrow(
      /Unsupported backup format/,
    );
  });

  it('serializes and parses v2 Full Cinova backup cleanly', () => {
    const json = serializeFullCinovaBackup({
      items: sampleItems,
      continueWatching: [
        {
          id: 'cw-1',
          title: 'Dune',
          episode: {title: 'Full Movie', link: 'https://example.com/dune'},
          type: 'movie',
          providerValue: 'cinova',
          infoUrl: 'https://example.com/dune',
          position: 1200,
          duration: 7200,
          updatedAt: 1700000002000,
        },
      ],
      searchHistory: ['Dune', 'Inception', 'Dune'],
      language: 'id',
    });

    const parsed = parseFullCinovaBackup(json);
    expect(parsed.items).toHaveLength(2);
    expect(parsed.continueWatching).toHaveLength(1);
    expect(parsed.continueWatching[0].title).toBe('Dune');
    expect(parsed.searchHistory).toEqual(['Dune', 'Inception']);
    expect(parsed.preferences?.language).toBe('id');
  });
});
