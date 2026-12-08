import { Navigate, Route, Routes, useLocation } from 'react-router';
import { About } from '../pages/About';
import { Account } from '../pages/Account';
import { Directory } from '../pages/Directory';
import { Finance } from '../pages/Finance';
import { Guide } from '../pages/Guide';
import { Home } from '../pages/Home';
import { HomeDetail } from '../pages/HomeDetail';
import { Homes } from '../pages/Homes';
import { Market } from '../pages/Market';
import { NotFound } from '../pages/NotFound';
import { Register } from '../pages/Register';
import { Resources } from '../pages/Resources';
import { Sell } from '../pages/Sell';
import { SignIn } from '../pages/SignIn';
import { Layout } from './Layout';

/** Keeps earlier /calculators links working. */
function OldCalculators() {
  return <Navigate to={`/finance${useLocation().search}`} replace />;
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="homes" element={<Homes />} />
        <Route path="homes/:id" element={<HomeDetail />} />
        <Route path="market" element={<Market />} />
        <Route path="finance" element={<Finance />} />
        <Route path="calculators" element={<OldCalculators />} />
        <Route path="directory" element={<Directory />} />
        <Route path="resources" element={<Resources />} />
        <Route path="resources/:slug" element={<Guide />} />
        <Route path="about" element={<About />} />
        <Route path="sell" element={<Sell />} />
        <Route path="sign-in" element={<SignIn />} />
        <Route path="register" element={<Register />} />
        <Route path="account" element={<Account />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
