import RootLayout from './layout/RootLayout';
import Home from './pages/Home';
import About from './pages/About';
import AllProducts from './pages/AllProducts';
import Artists from './pages/Artists';
import Trending from './pages/Trending';
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom';
import NotFound from './pages/NotFound';
import ProductDetail from './pages/ProductDetail';
import { productLoader } from './loaders/productLoader';
import LoginSignup from './pages/LoginSignup';
import Cart from './pages/Cart';
import PaymentResult from "./pages/PaymentResult";

function App() {

  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/all-products" element={<AllProducts />} />
        <Route path="/artists" element={<Artists />} />
        <Route path="/trending" element={<Trending />} />
        <Route path="/login" element={<LoginSignup />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/payment/success" element={<PaymentResult success />} />
        <Route path="/payment/failure" element={<PaymentResult success={false} />} />
        <Route path="/products/:id" element={<ProductDetail />} loader={productLoader}></Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    )
  );

  return (
    <RouterProvider router={router} />
  );
}

export default App;
