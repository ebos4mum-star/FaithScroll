import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

jest.setTimeout(30000);

import { HeritageHome } from '../src/heritage/HeritageHome';
import { HERITAGE_REGIONS } from '../src/heritage/regions';
import { HERITAGE_SITES } from '../src/heritage/sites';

describe('Christianity Around the World: landing screen', () => {
  it('renders without crashing and shows the title and all 5 regions', async () => {
    await render(<HeritageHome onBack={() => {}} />);
    expect(await screen.findByText('Christianity Around the World')).toBeTruthy();
    for (const r of HERITAGE_REGIONS) {
      expect((await screen.findAllByText(r.name)).length).toBeGreaterThan(0);
    }
  });

  it('shows every site title in the default "all entries" list', async () => {
    await render(<HeritageHome onBack={() => {}} />);
    for (const s of HERITAGE_SITES) {
      expect((await screen.findAllByText(s.title)).length).toBeGreaterThan(0);
    }
  });

  it('back button calls onBack', async () => {
    const onBack = jest.fn();
    await render(<HeritageHome onBack={onBack} />);
    fireEvent.press(await screen.findByLabelText('Back to Discover'));
    expect(onBack).toHaveBeenCalled();
  });

  it('tapping a region filters the entries list to that region only', async () => {
    await render(<HeritageHome onBack={() => {}} />);
    fireEvent.press((await screen.findAllByLabelText('Asia'))[0]);
    const asiaSites = HERITAGE_SITES.filter((s) => s.region === 'asia');
    const otherSites = HERITAGE_SITES.filter((s) => s.region !== 'asia');
    for (const s of asiaSites) expect((await screen.findAllByText(s.title)).length).toBeGreaterThan(0);
    for (const s of otherSites) expect(screen.queryByText(s.title)).toBeNull();
  });

  it('tapping a site opens its detail with era, summary and claim text', async () => {
    await render(<HeritageHome onBack={() => {}} />);
    const antioch = HERITAGE_SITES.find((s) => s.id === 'antioch')!;
    fireEvent.press((await screen.findAllByLabelText(antioch.title))[0]);
    expect((await screen.findAllByText(antioch.title)).length).toBeGreaterThan(0);
    expect((await screen.findAllByText(antioch.era)).length).toBeGreaterThan(0);
    expect(await screen.findByText(antioch.claims[0].text)).toBeTruthy();
  });

  it('a site linked to a real Footprints asset (Philippi/Lydia\'s Baptistery) shows the "Footprints of History" section', async () => {
    await render(<HeritageHome onBack={() => {}} />);
    const philippi = HERITAGE_SITES.find((s) => s.id === 'philippi')!;
    fireEvent.press((await screen.findAllByLabelText(philippi.title))[0]);
    expect(await screen.findByText('Footprints of History')).toBeTruthy();
  });

  it('a text-first site (no relatedGeoId, e.g. an Asia entry) shows the honest "no photograph matched yet" note instead', async () => {
    await render(<HeritageHome onBack={() => {}} />);
    const india = HERITAGE_SITES.find((s) => s.id === 'india-thomas-christians')!;
    fireEvent.press((await screen.findAllByLabelText(india.title))[0]);
    expect(await screen.findByText(/No authentic historical photograph is matched/)).toBeTruthy();
  });

  it('calling onOpenScripture with a related-Scripture tap closes the sheet and reports the reference', async () => {
    const onOpenScripture = jest.fn();
    await render(<HeritageHome onBack={() => {}} onOpenScripture={onOpenScripture} />);
    const philippi = HERITAGE_SITES.find((s) => s.id === 'philippi')!;
    fireEvent.press((await screen.findAllByLabelText(philippi.title))[0]);
    const ref = philippi.relatedScripture![0];
    fireEvent.press((await screen.findAllByText(ref))[0]);
    expect(onOpenScripture).toHaveBeenCalledWith(ref);
  });
});
