'use client';

import React, { memo } from 'react';
import { HeaderProvider } from './context';
import HeaderContainer from './Container';

const Header = memo(() => {
  return (
    <HeaderProvider>
      <HeaderContainer />
    </HeaderProvider>
  );
});

Header.displayName = 'Header';

export default Header;
