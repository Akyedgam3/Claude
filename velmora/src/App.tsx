import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import { Spinner } from "./components/ui";
import Home from "./pages/Home";

const Shop = lazy(() => import("./pages/Shop"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Login = lazy(() => import("./pages/Login"));
const Account = lazy(() => import("./pages/Account"));
const OrderView = lazy(() => import("./pages/OrderView"));
const Invoice = lazy(() => import("./pages/Invoice"));
const Setup = lazy(() => import("./pages/Setup"));
const Info = () => import("./pages/Info");
const Wholesale = lazy(() => Info().then(m => ({ default: m.Wholesale })));
const Contact = lazy(() => Info().then(m => ({ default: m.Contact })));
const Story = lazy(() => Info().then(m => ({ default: m.Story })));
const Legal = lazy(() => Info().then(m => ({ default: m.Legal })));
const NotFound = lazy(() => Info().then(m => ({ default: m.NotFound })));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const Accounting = lazy(() => import("./pages/admin/Accounting"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const People = () => import("./pages/admin/People");
const Customers = lazy(() => People().then(m => ({ default: m.Customers })));
const Partners = lazy(() => People().then(m => ({ default: m.Partners })));
const Team = lazy(() => People().then(m => ({ default: m.Team })));
const Inquiries = lazy(() => People().then(m => ({ default: m.Inquiries })));

export default function App() {
  const loc = useLocation();
  if (loc.pathname.startsWith("/admin") || loc.pathname.startsWith("/invoice/")) {
    return (
      <Suspense fallback={<Spinner />}>
        <Routes>
          <Route path="/invoice/:id" element={<Invoice />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="customers" element={<Customers />} />
            <Route path="partners" element={<Partners />} />
            <Route path="accounting" element={<Accounting />} />
            <Route path="inquiries" element={<Inquiries />} />
            <Route path="team" element={<Team />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </Suspense>
    );
  }
  return (
    <Layout>
      <Suspense fallback={<Spinner />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/account" element={<Account />} />
          <Route path="/order/:id" element={<OrderView />} />
          <Route path="/wholesale" element={<Wholesale />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/story" element={<Story />} />
          <Route path="/legal/:page" element={<Legal />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
