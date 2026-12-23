import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { muiComplexFormAxeConfig } from '../../tests/setup/axe-config.js';
import { MetadataFormFields } from './MetadataFormFields';
import { renderWithMui } from '../test-utils/render-with-mui';

const baseMetadata = {
  title: 'Test Title',
  artist: 'Test Artist',
  album: 'Test Album',
  albumArtist: 'Album Artist',
  genre: '',
  year: '2024',
  composer: 'Composer',
  publisher: 'Publisher',
  comment: 'A comment',
  description: 'A description',
  language: 'en',
  bpm: '120',
  copyright: '2024',
};

describe('MetadataFormFields', () => {
  it('renders all text fields for full section', () => {
    renderWithMui(<MetadataFormFields metadata={baseMetadata} onChange={() => {}} />);

    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Artist')).toBeInTheDocument();
    expect(screen.getByLabelText('Album')).toBeInTheDocument();
    expect(screen.getByLabelText('Album Artist')).toBeInTheDocument();
    expect(screen.getByLabelText('Year')).toBeInTheDocument();
    expect(screen.getByLabelText('Composer')).toBeInTheDocument();
    expect(screen.getByLabelText('Publisher')).toBeInTheDocument();
    expect(screen.getByLabelText('Comment')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByLabelText('Language')).toBeInTheDocument();
    expect(screen.getByLabelText('BPM')).toBeInTheDocument();
    expect(screen.getByLabelText('Copyright')).toBeInTheDocument();
    expect(screen.getByLabelText('Lyrics')).toBeInTheDocument();
    expect(screen.getByLabelText('Grouping')).toBeInTheDocument();
    expect(screen.getByLabelText('Disc Number')).toBeInTheDocument();
    expect(
      screen.getByRole('checkbox', {
        name: /compilation of songs by various artists/i,
      })
    ).toBeInTheDocument();
  });

  it('fills Various Artists when compilation is checked and album artist is empty', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithMui(
      <MetadataFormFields metadata={{ ...baseMetadata, albumArtist: '' }} onChange={onChange} />
    );

    await user.click(
      screen.getByRole('checkbox', { name: /compilation of songs by various artists/i })
    );

    expect(onChange).toHaveBeenCalledWith('compilation', true);
    expect(onChange).toHaveBeenCalledWith('albumArtist', 'Various Artists');
  });

  it('fires onChange callback when a field is edited', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithMui(<MetadataFormFields metadata={baseMetadata} onChange={onChange} />);

    const titleField = screen.getByLabelText('Title');
    await user.clear(titleField);
    await user.type(titleField, 'New');

    expect(onChange).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith('title', expect.any(String));
  });

  it('renders only albumCore fields when renderSection is albumCore', () => {
    renderWithMui(
      <MetadataFormFields metadata={baseMetadata} onChange={() => {}} renderSection="albumCore" />
    );

    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Album')).toBeInTheDocument();
    expect(screen.getByLabelText('Disc Number')).toBeInTheDocument();
    expect(screen.queryByLabelText('Composer')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Lyrics')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Publisher')).not.toBeInTheDocument();
  });

  it('renders only advanced fields when renderSection is advanced', () => {
    renderWithMui(
      <MetadataFormFields metadata={baseMetadata} onChange={() => {}} renderSection="advanced" />
    );

    expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Album')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Composer')).toBeInTheDocument();
    expect(screen.getByLabelText('Publisher')).toBeInTheDocument();
    expect(screen.getByLabelText('Lyrics')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithMui(
      <MetadataFormFields metadata={baseMetadata} onChange={() => {}} />
    );
    expect(await axe(container, muiComplexFormAxeConfig)).toHaveNoViolations();
  });
});
