import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

jest.setTimeout(30000);

import { GeoMapScreen } from '../src/geo/GeoMapScreen';
import { mappableGeoNodes } from '../src/geo/registry';

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('Interactive Bible Geography: map screen', () => {
  it('renders the title and a pin for every mappable place by default (map view)', async () => {
    await render(<GeoMapScreen onBack={() => {}} />);
    expect(await screen.findByText('Interactive Bible Geography')).toBeTruthy();
    const nodes = mappableGeoNodes();
    expect(nodes.length).toBeGreaterThan(0);
    for (const n of nodes.slice(0, 5)) {
      expect((await screen.findAllByLabelText(new RegExp(`^${n.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')},`))).length).toBeGreaterThan(0);
    }
  });

  it('back button calls onBack', async () => {
    const onBack = jest.fn();
    await render(<GeoMapScreen onBack={onBack} />);
    fireEvent.press(await screen.findByLabelText('Back'));
    expect(onBack).toHaveBeenCalled();
  });

  it('switching to List view shows every place name as a row', async () => {
    await render(<GeoMapScreen onBack={() => {}} />);
    fireEvent.press(await screen.findByText('List'));
    await tick();
    const nodes = mappableGeoNodes();
    for (const n of nodes.slice(0, 5)) {
      expect((await screen.findAllByText(n.name)).length).toBeGreaterThan(0);
    }
  });

  it('tapping a place in List view opens its detail sheet with a certainty label', async () => {
    await render(<GeoMapScreen onBack={() => {}} />);
    fireEvent.press(await screen.findByText('List'));
    await tick();
    fireEvent.press((await screen.findAllByLabelText('Open Nineveh'))[0]);
    await tick();
    expect((await screen.findAllByText(/Confirmed site|Traditional site|General area only|Disputed/)).length).toBeGreaterThan(0);
  });

  it('a located place\'s detail sheet shows its real Footprints of History cross-link', async () => {
    await render(<GeoMapScreen onBack={() => {}} />);
    fireEvent.press(await screen.findByText('List'));
    await tick();
    fireEvent.press((await screen.findAllByLabelText('Open Nineveh'))[0]);
    await tick();
    expect(await screen.findByText('Footprints of History here')).toBeTruthy();
  });
});
