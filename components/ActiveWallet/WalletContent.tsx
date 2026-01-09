import { AnimatePresence, motion, Transition } from 'framer-motion';
import { FC, useEffect, useRef } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { DrawerContent } from '../ui/drawer';
import BuyToken from './routes/BuyToken';
import Home from './routes/Home';
import SelectSend from './routes/SelectSend';
import Send from './routes/Send';
// import Moonpay from './routes/BuyToken/Moonpay';
import Tabbar from './components/Tabbar';
import Activity from './routes/Activity';
import ActivityDetails from './routes/Activity/ActivityDetails';
import Search from './routes/Search';
import { SelectDestinationNetwork } from './routes/SelectDestinationNetwork';
import Settings from './routes/Settings';
import { WithdrawTo } from './routes/WithdrawTo';
import WalletList from './routes/Settings/WalletList';

// const MoonPayProvider = dynamic(
//   () => import('@moonpay/moonpay-react').then((mod) => mod.MoonPayProvider),
//   {
//     ssr: false,
//   },
// );

const AnimatedRoutes: FC = () => {
  const location = useLocation();
  const prevLocationRef = useRef<string>(location.pathname);
  const isFirstRender = useRef(true);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 24 : -24,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 24 : -24,
      opacity: 0,
    }),
  };

  useEffect(() => {
    isFirstRender.current = false;
  }, []);

  const transition: Transition = {
    type: 'spring',
    bounce: 0,
    duration: 0.23,
  };

  // Tabbar animation variants - always slide left
  const tabbarVariants = {
    enter: {
      x: -20,
      opacity: 0,
    },
    center: {
      x: 0,
      opacity: 1,
      transition: {
        ...transition,
        delay: 0.12,
      },
    },
    exit: {
      x: -20,
      opacity: 0,
      transition: {
        ...transition,
      },
    },
  };

  // Define route order for transition direction
  const routeOrder = [
    '/',
    '/activity',
    '/activity-details',
    '/settings',
    '/wallet-list',
  ];
  const currentIndex = routeOrder.indexOf(location.pathname);
  const prevIndex = routeOrder.indexOf(prevLocationRef.current);
  const direction = currentIndex > prevIndex ? 1 : -1;

  useEffect(() => {
    prevLocationRef.current = location.pathname;
  }, [location.pathname]);

  return (
    <div className="flex h-full w-full flex-1 flex-col">
      <div className="flex flex-1 flex-col overflow-hidden">
        <AnimatePresence mode="popLayout" custom={direction}>
          <motion.div
            key={location.pathname}
            custom={direction}
            variants={slideVariants}
            initial={isFirstRender.current ? false : 'enter'}
            animate={'center'}
            exit={'exit'}
            transition={transition}
            className="flex h-full w-full flex-1 flex-col"
          >
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/send" element={<Send />} />
              <Route path="/withdraw-to" element={<WithdrawTo />} />
              <Route path="/select-send" element={<SelectSend />} />
              <Route
                path="/select-destination-network"
                element={<SelectDestinationNetwork />}
              />
              <Route path="/buy" element={<BuyToken />} />
              {/* <Route path="/buy/moonpay" element={<Moonpay />} /> */}
              <Route path="/search" element={<Search />} />
              <Route path="/activity" element={<Activity />} />
              <Route path="/activity-details" element={<ActivityDetails />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/wallet-list" element={<WalletList />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {['/', '/activity'].includes(location.pathname) && (
          <motion.div
            key="tabbar"
            variants={tabbarVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={transition}
          >
            <Tabbar />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const WalletContent: FC<{
  initialPath?: string;
}> = ({ initialPath = '/' }) => {
  return (
    <DrawerContent className="bg-white-100-gradient flex w-screen! flex-col overflow-x-hidden backdrop-blur-[50px]">
      <MemoryRouter initialEntries={[initialPath]}>
        <AnimatedRoutes />
      </MemoryRouter>
    </DrawerContent>
  );
};

export default WalletContent;
