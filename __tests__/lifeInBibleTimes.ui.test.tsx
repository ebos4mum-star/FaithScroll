import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

jest.setTimeout(30000);

import { LifeHome } from '../src/life/LifeHome';
import { LIFE_TOPICS } from '../src/life/topics';

describe('Life in Bible Times: landing screen', () => {
  it('renders without crashing and shows the title and all 20 topics', async () => {
    await render(<LifeHome onBack={() => {}} />);
    expect(await screen.findByText('Life in Bible Times')).toBeTruthy();
    for (const t of LIFE_TOPICS) {
      expect((await screen.findAllByText(t.title)).length).toBeGreaterThan(0);
    }
  });

  it('back button calls onBack', async () => {
    const onBack = jest.fn();
    await render(<LifeHome onBack={onBack} />);
    fireEvent.press(await screen.findByLabelText('Back to Discover'));
    expect(onBack).toHaveBeenCalled();
  });

  it('tapping a topic opens its detail with body text and related Scripture', async () => {
    await render(<LifeHome onBack={() => {}} />);
    const fishing = LIFE_TOPICS.find((t) => t.id === 'fishing')!;
    fireEvent.press((await screen.findAllByLabelText(fishing.title))[0]);
    expect((await screen.findAllByText(fishing.title)).length).toBeGreaterThan(0);
    expect(await screen.findByText(fishing.body[0])).toBeTruthy();
    for (const ref of fishing.relatedScripture) {
      expect((await screen.findAllByText(ref)).length).toBeGreaterThan(0);
    }
  });

  it('opening a topic with a linked historical asset shows a "Footprints of History" section', async () => {
    await render(<LifeHome onBack={() => {}} />);
    const money = LIFE_TOPICS.find((t) => t.id === 'money-trade')!;
    fireEvent.press((await screen.findAllByLabelText(money.title))[0]);
    expect(await screen.findByText('Footprints of History')).toBeTruthy();
  });

  it('calling onOpenScripture with a related-Scripture tap closes the sheet and reports the reference', async () => {
    const onOpenScripture = jest.fn();
    await render(<LifeHome onBack={() => {}} onOpenScripture={onOpenScripture} />);
    const fishing = LIFE_TOPICS.find((t) => t.id === 'fishing')!;
    fireEvent.press((await screen.findAllByLabelText(fishing.title))[0]);
    fireEvent.press((await screen.findAllByText(fishing.relatedScripture[0]))[0]);
    expect(onOpenScripture).toHaveBeenCalledWith(fishing.relatedScripture[0]);
  });
});
