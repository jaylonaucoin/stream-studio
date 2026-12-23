export const ITUNES_METADATA_DEFAULTS = {
  compilation: false,
  discNumber: '',
  totalDiscs: '',
  grouping: '',
  lyrics: '',
  sortTitle: '',
  sortArtist: '',
  sortAlbum: '',
  sortAlbumArtist: '',
  sortComposer: '',
};

export const DEFAULT_METADATA = {
  title: '',
  artist: '',
  album: '',
  albumArtist: '',
  genre: '',
  year: '',
  trackNumber: '',
  totalTracks: '',
  composer: '',
  publisher: '',
  comment: '',
  description: '',
  language: '',
  copyright: '',
  bpm: '',
  ...ITUNES_METADATA_DEFAULTS,
};

export const DEFAULT_PLAYLIST_SHARED_METADATA = {
  artist: '',
  album: '',
  albumArtist: '',
  genre: '',
  year: '',
  composer: '',
  publisher: '',
  comment: '',
  description: '',
  language: '',
  copyright: '',
  bpm: '',
  ...ITUNES_METADATA_DEFAULTS,
};

export const DEFAULT_CHAPTER_METADATA = {
  albumMetadata: {
    artist: '',
    album: '',
    albumArtist: '',
    genre: '',
    year: '',
    composer: '',
    publisher: '',
    comment: '',
    description: '',
    language: '',
    copyright: '',
    bpm: '',
    ...ITUNES_METADATA_DEFAULTS,
  },
  chapterTitleTemplate: '{chapterTitle}',
};

export const DEFAULT_SEGMENT_METADATA = {
  albumMetadata: {
    artist: '',
    album: '',
    albumArtist: '',
    genre: '',
    year: '',
    composer: '',
    publisher: '',
    comment: '',
    description: '',
    language: '',
    copyright: '',
    bpm: '',
    ...ITUNES_METADATA_DEFAULTS,
  },
  perSegmentMetadata: [],
};

export const PLAYLIST_ITEMS_PER_PAGE = 20;
