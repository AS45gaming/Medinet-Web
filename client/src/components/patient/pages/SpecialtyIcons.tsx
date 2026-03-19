
import React from 'react';
import { 
  Brain as BrainIcon, 
  Baby as BabyIcon, 
  Bone as BoneIcon, 
  Smile as SmileIcon, 
  User, 
  Droplet as DropletIcon 
} from 'lucide-react';


export const Brain = (props: React.SVGProps<SVGSVGElement>) => (
  <BrainIcon {...props} />
);

export const Baby = (props: React.SVGProps<SVGSVGElement>) => (
  <BabyIcon {...props} />
);

export const Bone = (props: React.SVGProps<SVGSVGElement>) => (
  <BoneIcon {...props} />
);

export const Smile = (props: React.SVGProps<SVGSVGElement>) => (
  <SmileIcon {...props} />
);

export const Female = (props: React.SVGProps<SVGSVGElement>) => (
  <User {...props} /> // Using User as a fallback since Female isn't available
);

export const Droplet = (props: React.SVGProps<SVGSVGElement>) => (
  <DropletIcon {...props} />
);
