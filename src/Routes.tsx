import { Provider } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router';
import { BASE_NAME } from './constants/api';
import { Layout } from './components/Layout';
import { SmoothScroll } from './components/SmoothScroll';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/Product';
import Story from './pages/Story';
import Contact from './pages/Contact';
import FindUs from './pages/FindUs';
import Reviews from './pages/Reviews';
import Faqs from './pages/Faqs';
import Checkout from './pages/Checkout';
import BottlePreview from './pages/BottlePreview';
import {
  Accessibility,
  Privacy,
  Refunds,
  Terms,
} from './pages/Policy';
import { store } from './redux/store';

const viteBasename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
const routerBasename = BASE_NAME !== '/' ? BASE_NAME : viteBasename;

function AppRoutes() {
  return (
    <Provider store={store}>
      <BrowserRouter basename={routerBasename}>
        <SmoothScroll>
          <Routes>
            <Route path="/bottle" element={<BottlePreview />} />
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              <Route path="/story" element={<Story />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/find-us" element={<FindUs />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/faqs" element={<Faqs />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/accessibility" element={<Accessibility />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/refunds" element={<Refunds />} />
            </Route>
          </Routes>
        </SmoothScroll>
      </BrowserRouter>
    </Provider>
  );
}

export default AppRoutes;
