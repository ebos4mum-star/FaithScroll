import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

// Same root cause and fix as cloudflareCatalogBuild.test.ts and shell.test.tsx: real component rendering
// is legitimately slower than Jest's default 5000ms per-test timeout under real parallel-run system load,
// not an app-code bug or real flakiness.
jest.setTimeout(30000);

import { FootprintsHome } from '../src/footprints/FootprintsHome';
import { AssetDetail } from '../src/footprints/AssetDetail';
import { HISTORICAL_ASSETS } from '../src/data/historicalAssets';
import { LOCATIONS } from '../src/data/locations';

describe('Footprints of History: landing screen', () => {
  it('renders without crashing and shows the collection title, a featured item and category filters', async () => {
    await render(<FootprintsHome onBack={() => {}} />);
    expect(await screen.findByText('Footprints of History')).toBeTruthy();
    expect(await screen.findByText(new RegExp(`All \\(${HISTORICAL_ASSETS.length}\\)`))).toBeTruthy();
    expect(screen.getByTestId('footprints-home')).toBeTruthy();
  });

  it('back button calls onBack', async () => {
    const onBack = jest.fn();
    await render(<FootprintsHome onBack={onBack} />);
    fireEvent.press(await screen.findByLabelText('Back to Discover'));
    expect(onBack).toHaveBeenCalled();
  });

  it('tapping a grid item opens its detail sheet with the title', async () => {
    await render(<FootprintsHome onBack={() => {}} />);
    const first = HISTORICAL_ASSETS[0];
    const items = await screen.findAllByLabelText(first.title);
    fireEvent.press(items[0]);
    expect((await screen.findAllByText(first.title)).length).toBeGreaterThan(0);
  });
});

describe('Footprints of History: asset detail', () => {
  it('shows relevance, attribution and related Scripture for an asset that has them', async () => {
    const withScripture = HISTORICAL_ASSETS.find((a) => a.relatedScripture?.length);
    expect(withScripture).toBeDefined();
    await render(<AssetDetail asset={withScripture!} />);
    expect(await screen.findByText(withScripture!.title)).toBeTruthy();
    expect(await screen.findByText(withScripture!.relevance)).toBeTruthy();
    for (const ref of withScripture!.relatedScripture!) {
      expect((await screen.findAllByText(ref)).length).toBeGreaterThan(0);
    }
  });

  it('shows a "related location" block, resolved through the Phase 2 shared geo registry, for an asset whose relatedLocationIds reference a real geo registry place with no full LOCATIONS pack (an EXTRA_PLACES-only id)', async () => {
    const extraPlaceOnly = HISTORICAL_ASSETS.find((a) => a.relatedLocationIds?.length && !(a.relatedLocationIds[0] in LOCATIONS));
    expect(extraPlaceOnly).toBeDefined();
    await render(<AssetDetail asset={extraPlaceOnly!} />);
    expect(await screen.findByText(extraPlaceOnly!.title)).toBeTruthy();
    expect(await screen.findByText('Related location')).toBeTruthy();
  });

  it('shows no "related location" block for an asset with no relatedLocationIds at all', async () => {
    const none = HISTORICAL_ASSETS.find((a) => !a.relatedLocationIds?.length);
    expect(none).toBeDefined();
    await render(<AssetDetail asset={none!} />);
    expect(await screen.findByText(none!.title)).toBeTruthy();
    expect(screen.queryByText('Related location')).toBeNull();
  });
});
