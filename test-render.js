import React from 'react';
import { renderToString } from 'react-dom/server';
import { StudioDetail } from './src/app/pages/StudioDetail.tsx';

// Mock dependencies
jest.mock('motion/react', () => ({ motion: { div: 'div' }, AnimatePresence: 'div', useMotionValue: () => {}, useSpring: () => {} }));
