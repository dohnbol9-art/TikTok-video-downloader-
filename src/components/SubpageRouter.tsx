import React from 'react';
import { findLandingPageByPath } from '../seo/landingPages';
import { LandingPageView } from './LandingPageView';

export interface SubpageRouterProps {
  pathname: string;
}

export const SubpageRouter: React.FC<SubpageRouterProps> = ({ pathname }) => {
  const page = findLandingPageByPath(pathname);
  if (!page) {
    return null;
  }
  return <LandingPageView page={page} />;
};

export default SubpageRouter;
