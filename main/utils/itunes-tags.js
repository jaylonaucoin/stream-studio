/**
 * iTunes / Apple Music compatible tag helpers
 */
const { encodeMetadataValue } = require('./metadata');

/**
 * @param {unknown} value
 * @returns {boolean}
 */
function isCompilationEnabled(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

/**
 * @param {Object} metadata
 * @returns {string}
 */
function formatTrackTag(metadata) {
  if (!metadata?.trackNumber) return '';
  return metadata.totalTracks
    ? `${metadata.trackNumber}/${metadata.totalTracks}`
    : String(metadata.trackNumber);
}

/**
 * @param {Object} metadata
 * @returns {string}
 */
function formatDiscTag(metadata) {
  if (!metadata?.discNumber) return '';
  return metadata.totalDiscs
    ? `${metadata.discNumber}/${metadata.totalDiscs}`
    : String(metadata.discNumber);
}

/**
 * Apply iTunes-oriented fields onto a node-id3 tag object.
 * @param {Object} tags
 * @param {Object} metadata
 * @returns {Object}
 */
function applyItunesFieldsToId3Tags(tags, metadata) {
  const trackTag = formatTrackTag(metadata);
  if (trackTag) tags.trackNumber = encodeMetadataValue(trackTag);

  const discTag = formatDiscTag(metadata);
  if (discTag) tags.partOfSet = encodeMetadataValue(discTag);

  if (metadata.grouping) tags.contentGroup = encodeMetadataValue(metadata.grouping);
  if (metadata.sortTitle) tags.titleSortOrder = encodeMetadataValue(metadata.sortTitle);
  if (metadata.sortArtist) tags.performerSortOrder = encodeMetadataValue(metadata.sortArtist);
  if (metadata.sortAlbum) tags.albumSortOrder = encodeMetadataValue(metadata.sortAlbum);
  if (metadata.sortAlbumArtist) tags.TSO2 = encodeMetadataValue(metadata.sortAlbumArtist);
  if (metadata.sortComposer) tags.TSOC = encodeMetadataValue(metadata.sortComposer);

  if (metadata.lyrics) {
    tags.unsynchronisedLyrics = {
      language: metadata.language || 'eng',
      text: encodeMetadataValue(metadata.lyrics),
    };
  }

  if (isCompilationEnabled(metadata.compilation)) {
    tags.TCMP = '1';
  }

  return tags;
}

/**
 * Append iTunes-oriented ffmpeg metadata args.
 * @param {string[]} args
 * @param {Object} metadata
 * @returns {string[]}
 */
function appendItunesFfmpegMetadataArgs(args, metadata) {
  const trackTag = formatTrackTag(metadata);
  if (trackTag) args.push('-metadata', `track=${encodeMetadataValue(trackTag)}`);

  const discTag = formatDiscTag(metadata);
  if (discTag) args.push('-metadata', `disc=${encodeMetadataValue(discTag)}`);

  if (metadata.grouping)
    args.push('-metadata', `grouping=${encodeMetadataValue(metadata.grouping)}`);
  if (metadata.lyrics) args.push('-metadata', `lyrics=${encodeMetadataValue(metadata.lyrics)}`);
  if (metadata.sortTitle)
    args.push('-metadata', `sort_name=${encodeMetadataValue(metadata.sortTitle)}`);
  if (metadata.sortArtist)
    args.push('-metadata', `sort_artist=${encodeMetadataValue(metadata.sortArtist)}`);
  if (metadata.sortAlbum)
    args.push('-metadata', `sort_album=${encodeMetadataValue(metadata.sortAlbum)}`);
  if (metadata.sortAlbumArtist)
    args.push('-metadata', `sort_album_artist=${encodeMetadataValue(metadata.sortAlbumArtist)}`);
  if (metadata.sortComposer)
    args.push('-metadata', `sort_composer=${encodeMetadataValue(metadata.sortComposer)}`);
  if (isCompilationEnabled(metadata.compilation)) {
    args.push('-metadata', 'compilation=1');
  }

  return args;
}

module.exports = {
  isCompilationEnabled,
  formatTrackTag,
  formatDiscTag,
  applyItunesFieldsToId3Tags,
  appendItunesFfmpegMetadataArgs,
};
