
import React from 'react';
import { Pill } from 'lucide-react';

// This component exports a custom medication icon that's not directly available in lucide-react
export const PillBottle = (props: React.SVGProps<SVGSVGElement>) => (
  <Pill {...props} />
);
