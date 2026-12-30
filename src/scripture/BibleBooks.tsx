import React from 'react';
import { Text } from 'react-native';
import { BOOKS } from './books';
import { Pill, Section } from '../ui/kit';
import { colors, space, type } from '../theme';
import { WEB_ATTRIBUTION } from './bible';

/** Every book of the bundled World English Bible, so the Bible can be read from the first launch even before any story is published. */
export function BibleBooks({ onPick }: { onPick: (book: string) => void }) {
  const groups: [string, typeof BOOKS][] = [['Old Testament', BOOKS.slice(0, 39)], ['New Testament', BOOKS.slice(39)]];
  return (
    <>
      {groups.map(([title, list]) => (
        <Section key={title} title={`Read the Bible · ${title}`}>
          {list.map((b) => <Pill key={b.name} label={b.name} onPress={() => onPick(b.name)} a11y={`Read ${b.name}`} />)}
        </Section>
      ))}
      <Text style={{ color: colors.textFaint, fontSize: type.caption, lineHeight: 16, marginTop: space.sm }}>{WEB_ATTRIBUTION} Works offline.</Text>
    </>
  );
}
