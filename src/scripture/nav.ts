import { createContext, useContext } from 'react';

/** Lets any screen open the Bible reader (optionally at a reference) without passing a callback through every level. */
export interface BibleNav { openBible: (reference?: string) => void }
export const BibleNavContext = createContext<BibleNav>({ openBible: () => {} });
export const useBibleNav = () => useContext(BibleNavContext);
