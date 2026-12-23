import {
  Box,
  TextField,
  FormControl,
  FormControlLabel,
  Checkbox,
  InputLabel,
  Select,
  MenuItem,
  Typography,
} from '@mui/material';
import { GENRES } from '../constants';

export function MetadataFormFields({
  metadata,
  onChange,
  errors = {},
  showTrackNumbers = false,
  showTotalTracksOnly = false,
  totalTracksDisplay = null,
  hideTitle = false,
  hideArtist = false,
  hideLyrics = false,
  hidePerFileSort = false,
  /** When set, render only a subsection for batch library UI */
  renderSection = 'full',
}) {
  const albumCore = renderSection === 'full' || renderSection === 'albumCore';
  const advanced = renderSection === 'full' || renderSection === 'advanced';

  return (
    <>
      {!hideTitle && albumCore && (
        <TextField
          fullWidth
          label="Title"
          value={metadata.title || ''}
          onChange={(e) => onChange('title', e.target.value)}
          margin="normal"
          error={!!errors.title}
          helperText={errors.title}
        />
      )}
      {!hideArtist && albumCore && (
        <TextField
          fullWidth
          label="Artist"
          value={metadata.artist || ''}
          onChange={(e) => onChange('artist', e.target.value)}
          margin="normal"
          error={!!errors.artist}
          helperText={errors.artist}
        />
      )}
      {albumCore && (
        <>
          <TextField
            fullWidth
            label="Album"
            value={metadata.album || ''}
            onChange={(e) => onChange('album', e.target.value)}
            margin="normal"
            error={!!errors.album}
            helperText={errors.album}
          />
          <TextField
            fullWidth
            label="Album Artist"
            value={metadata.albumArtist || ''}
            onChange={(e) => onChange('albumArtist', e.target.value)}
            margin="normal"
            error={!!errors.albumArtist}
            helperText={errors.albumArtist}
          />
          <FormControlLabel
            sx={{ mt: 1, alignItems: 'flex-start' }}
            control={
              <Checkbox
                checked={Boolean(metadata.compilation)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onChange('compilation', checked);
                  if (checked && !(metadata.albumArtist || '').trim()) {
                    onChange('albumArtist', 'Various Artists');
                  }
                }}
                slotProps={{
                  input: {
                    'aria-label': 'Album is a compilation of songs by various artists',
                  },
                }}
              />
            }
            label={
              <Box>
                <Typography variant="body2">
                  Album is a compilation of songs by various artists
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Apple Music and iTunes group these tracks under Compilations. Keep Album Artist
                  as Various Artists, and set each track Artist separately.
                </Typography>
              </Box>
            }
          />
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Disc Number"
              value={metadata.discNumber || ''}
              onChange={(e) => onChange('discNumber', e.target.value)}
              type="number"
              error={!!errors.discNumber}
              helperText={errors.discNumber}
            />
            <TextField
              fullWidth
              label="Total Discs"
              value={metadata.totalDiscs || ''}
              onChange={(e) => onChange('totalDiscs', e.target.value)}
              type="number"
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Genre</InputLabel>
              <Select
                value={metadata.genre || ''}
                label="Genre"
                onChange={(e) => onChange('genre', e.target.value)}
                error={!!errors.genre}
              >
                <MenuItem value="">None</MenuItem>
                {GENRES.map((genre) => (
                  <MenuItem key={genre} value={genre}>
                    {genre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Year"
              value={metadata.year || ''}
              onChange={(e) => onChange('year', e.target.value)}
              type="number"
              error={!!errors.year}
              helperText={errors.year}
            />
          </Box>
          {showTotalTracksOnly && (
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                fullWidth
                label="Total Tracks (album)"
                value={metadata.totalTracks || ''}
                onChange={(e) => onChange('totalTracks', e.target.value)}
                type="number"
              />
            </Box>
          )}
          {showTrackNumbers && !showTotalTracksOnly && (
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                fullWidth
                label="Track Number"
                value={metadata.trackNumber || ''}
                onChange={(e) => onChange('trackNumber', e.target.value)}
                type="number"
                error={!!errors.trackNumber}
                helperText={errors.trackNumber}
              />
              <TextField
                fullWidth
                label="Total Tracks"
                value={metadata.totalTracks || ''}
                onChange={(e) => onChange('totalTracks', e.target.value)}
                type="number"
              />
            </Box>
          )}
          {totalTracksDisplay !== null && (
            <Box sx={{ mt: 2, mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Track numbers will auto-increment. Total tracks: {totalTracksDisplay} (automatic)
              </Typography>
            </Box>
          )}
        </>
      )}
      {advanced && (
        <>
          <TextField
            fullWidth
            label="Composer"
            value={metadata.composer || ''}
            onChange={(e) => onChange('composer', e.target.value)}
            margin="normal"
            error={!!errors.composer}
            helperText={errors.composer}
          />
          <TextField
            fullWidth
            label="Grouping"
            value={metadata.grouping || ''}
            onChange={(e) => onChange('grouping', e.target.value)}
            margin="normal"
            helperText="iTunes Grouping field, used to cluster related tracks"
          />
          {!hideLyrics && (
            <TextField
              fullWidth
              label="Lyrics"
              value={metadata.lyrics || ''}
              onChange={(e) => onChange('lyrics', e.target.value)}
              margin="normal"
              multiline
              rows={4}
            />
          )}
          {!hidePerFileSort && (
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                fullWidth
                label="Sort Title"
                value={metadata.sortTitle || ''}
                onChange={(e) => onChange('sortTitle', e.target.value)}
              />
              <TextField
                fullWidth
                label="Sort Artist"
                value={metadata.sortArtist || ''}
                onChange={(e) => onChange('sortArtist', e.target.value)}
              />
            </Box>
          )}
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Sort Album"
              value={metadata.sortAlbum || ''}
              onChange={(e) => onChange('sortAlbum', e.target.value)}
            />
            <TextField
              fullWidth
              label="Sort Album Artist"
              value={metadata.sortAlbumArtist || ''}
              onChange={(e) => onChange('sortAlbumArtist', e.target.value)}
            />
          </Box>
          <TextField
            fullWidth
            label="Sort Composer"
            value={metadata.sortComposer || ''}
            onChange={(e) => onChange('sortComposer', e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Publisher"
            value={metadata.publisher || ''}
            onChange={(e) => onChange('publisher', e.target.value)}
            margin="normal"
            error={!!errors.publisher}
            helperText={errors.publisher}
          />
          <TextField
            fullWidth
            label="Comment"
            value={metadata.comment || ''}
            onChange={(e) => onChange('comment', e.target.value)}
            margin="normal"
            multiline
            rows={2}
            error={!!errors.comment}
            helperText={errors.comment}
          />
          <TextField
            fullWidth
            label="Description"
            value={metadata.description || ''}
            onChange={(e) => onChange('description', e.target.value)}
            margin="normal"
            multiline
            rows={3}
            error={!!errors.description}
            helperText={errors.description}
          />
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Language"
              value={metadata.language || ''}
              onChange={(e) => onChange('language', e.target.value)}
              error={!!errors.language}
              helperText={errors.language}
            />
            <TextField
              fullWidth
              label="BPM"
              value={metadata.bpm || ''}
              onChange={(e) => onChange('bpm', e.target.value)}
              type="number"
              error={!!errors.bpm}
              helperText={errors.bpm}
            />
          </Box>
          <TextField
            fullWidth
            label="Copyright"
            value={metadata.copyright || ''}
            onChange={(e) => onChange('copyright', e.target.value)}
            margin="normal"
            error={!!errors.copyright}
            helperText={errors.copyright}
          />
        </>
      )}
    </>
  );
}
