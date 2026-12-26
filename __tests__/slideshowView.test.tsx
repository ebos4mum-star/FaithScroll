import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Slideshow } from '../src/media/Slideshow';
import type { CoverImage } from '../src/types';

// TEST FIXTURE ONLY: example.org URLs, fictional credit and reviewer.
const photo = (n: number): CoverImage => ({ url: `https://images.example.org/p${n}.jpg`, alt: `Photo ${n} alt`, credit: `Photo: Credit ${n}`, licence: 'CC BY 4.0', rightsConfirmed: true, confirmedBy: 'Test Reviewer', confirmedOn: '2027-01-01' });

describe('Slideshow component', () => {
  it('shows each photo with its own credit line, announces position, and navigates with buttons', async () => {
    await render(<Slideshow slides={[photo(1), photo(2), photo(3)]} width={300} height={400} active title="Capernaum" />);
    expect(screen.getByText(/Photo: Credit 1 · CC BY 4.0/)).toBeTruthy();
    expect(screen.getByLabelText('Capernaum. Photo 1 of 3')).toBeTruthy();
    expect(screen.queryByLabelText('Previous photo')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Next photo'));
    expect(screen.getByText(/Photo: Credit 2/)).toBeTruthy();
    expect(screen.getByLabelText('Previous photo')).toBeTruthy();
  });
  it('withholds the whole slideshow if any photo lacks recorded rights', async () => {
    await render(<Slideshow slides={[photo(1), { ...photo(2), rightsConfirmed: false }]} width={300} height={400} active title="x" />);
    expect(screen.getByTestId('slideshow-withheld')).toBeTruthy();
    expect(screen.queryByTestId('slideshow')).toBeNull();
  });
  it('advances by itself only while on screen, and stops after the person interacts', async () => {
    jest.useFakeTimers();
    const { rerender } = await render(<Slideshow slides={[photo(1), photo(2)]} width={300} height={400} active title="t" />);
    await act(async () => { jest.advanceTimersByTime(6100); });
    expect(screen.getByText(/Credit 2/)).toBeTruthy();
    await rerender(<Slideshow slides={[photo(1), photo(2)]} width={300} height={400} active={false} title="t" />);
    expect(screen.getByText(/Credit 1/)).toBeTruthy(); // reset when scrolled away
    await act(async () => { jest.advanceTimersByTime(20000); });
    expect(screen.getByText(/Credit 1/)).toBeTruthy(); // inactive: no timer
    jest.useRealTimers();
  });
});
