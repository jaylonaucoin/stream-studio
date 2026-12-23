import { createRequire } from 'node:module';
import { describe, it, expect } from 'vitest';

const require = createRequire(import.meta.url);
const {
  isCompilationEnabled,
  formatTrackTag,
  formatDiscTag,
  applyItunesFieldsToId3Tags,
  appendItunesFfmpegMetadataArgs,
} = require('./itunes-tags.js');

describe('isCompilationEnabled', () => {
  it('accepts common truthy compilation values', () => {
    expect(isCompilationEnabled(true)).toBe(true);
    expect(isCompilationEnabled(1)).toBe(true);
    expect(isCompilationEnabled('1')).toBe(true);
    expect(isCompilationEnabled('true')).toBe(true);
  });

  it('rejects empty and false values', () => {
    expect(isCompilationEnabled(false)).toBe(false);
    expect(isCompilationEnabled('')).toBe(false);
    expect(isCompilationEnabled(undefined)).toBe(false);
  });
});

describe('format tags', () => {
  it('formats track and disc with totals', () => {
    expect(formatTrackTag({ trackNumber: '3', totalTracks: '10' })).toBe('3/10');
    expect(formatDiscTag({ discNumber: '1', totalDiscs: '2' })).toBe('1/2');
  });
});

describe('applyItunesFieldsToId3Tags', () => {
  it('writes iTunes frames onto the tag object', () => {
    const tags = applyItunesFieldsToId3Tags(
      {},
      {
        compilation: true,
        lyrics: 'Words',
        grouping: 'Set',
        discNumber: '2',
        sortAlbumArtist: 'Various Artists',
      }
    );
    expect(tags.TCMP).toBe('1');
    expect(tags.unsynchronisedLyrics.text).toBe('Words');
    expect(tags.contentGroup).toBe('Set');
    expect(tags.partOfSet).toBe('2');
    expect(tags.TSO2).toBe('Various Artists');
  });
});

describe('appendItunesFfmpegMetadataArgs', () => {
  it('appends ffmpeg metadata pairs', () => {
    const args = appendItunesFfmpegMetadataArgs([], {
      compilation: true,
      lyrics: 'Words',
      grouping: 'Set',
    });
    expect(args).toEqual([
      '-metadata',
      'grouping=Set',
      '-metadata',
      'lyrics=Words',
      '-metadata',
      'compilation=1',
    ]);
  });
});
