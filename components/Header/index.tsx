'use client';

import React, { memo } from 'react';
import HeaderContainer from './Container';

const Header = memo(() => {
  return <HeaderContainer />;
});

Header.displayName = 'Header';

export default Header;
