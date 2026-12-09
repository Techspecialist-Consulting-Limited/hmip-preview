import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { About } from '../pages/About';
import { Enquiries, EnquiryThread } from '../pages/account/Enquiries';
import { Overview } from '../pages/account/Overview';
import { Properties } from '../pages/account/Properties';
import { PropertyForm } from '../pages/account/PropertyForm';
import { PropertyManage } from '../pages/account/PropertyManage';
import { Settings } from '../pages/account/Settings';
import { Verification } from '../pages/account/Verification';
import { RoleOnly, Workspace } from '../pages/account/Workspace';
import { Directory } from '../pages/Directory';
import { Finance } from '../pages/Finance';
import { Guide } from '../pages/Guide';
import { Home } from '../pages/Home';
import { HomeDetail } from '../pages/HomeDetail';
import { Homes } from '../pages/Homes';
import { DataBank, DatasetDetail } from '../pages/market/DataBank';
import { ExploreData } from '../pages/market/Explore';
import { MarketLayout } from '../pages/market/MarketLayout';
import { MarketOverview } from '../pages/market/Overview';
import { PropertyPrices } from '../pages/market/Prices';
import { NotFound } from '../pages/NotFound';
import { Recover } from '../pages/Recover';
import { Register } from '../pages/Register';
import { Resources } from '../pages/Resources';
import { ResearchReport } from '../pages/ResearchReport';
import { Sell } from '../pages/Sell';
import { SignIn } from '../pages/SignIn';
import { Layout } from './Layout';

// The review desk exists only in development and presentation builds; a production build leaves it out.
const ReviewDesk = __DEMO__ ? lazy(() => import('../pages/review/ReviewDesk').then((m) => ({ default: m.ReviewDesk }))) : undefined;

/** Keeps earlier /calculators links working. */
function OldCalculators() {
  return <Navigate to={`/finance${useLocation().search}`} replace />;
}

export function App() {
  return (
    <Routes>
      {ReviewDesk && <Route path="local-review" element={<Suspense><ReviewDesk /></Suspense>} />}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="homes" element={<Homes />} />
        <Route path="homes/:id" element={<HomeDetail />} />
        <Route path="market" element={<MarketLayout />}>
          <Route index element={<MarketOverview />} />
          <Route path="data" element={<ExploreData />} />
          <Route path="prices" element={<PropertyPrices />} />
          <Route path="data-bank" element={<DataBank />} />
          <Route path="data-bank/:id" element={<DatasetDetail />} />
        </Route>
        <Route path="finance" element={<Finance />} />
        <Route path="calculators" element={<OldCalculators />} />
        <Route path="directory" element={<Directory />} />
        <Route path="resources" element={<Resources />} />
        <Route path="resources/reports/:id" element={<ResearchReport />} />
        <Route path="resources/:slug" element={<Guide />} />
        <Route path="about" element={<About />} />
        <Route path="sell" element={<Sell />} />
        <Route path="sign-in" element={<SignIn />} />
        <Route path="register" element={<Register />} />
        <Route path="recover" element={<Recover />} />
        <Route path="account" element={<Workspace />}>
          <Route index element={<Overview />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="enquiries/:id" element={<EnquiryThread />} />
          <Route path="settings" element={<Settings />} />
          <Route element={<RoleOnly role="seller" />}>
            <Route path="properties" element={<Properties />} />
            <Route path="properties/new" element={<PropertyForm />} />
            <Route path="properties/:id" element={<PropertyManage />} />
            <Route path="properties/:id/edit" element={<PropertyForm />} />
            <Route path="verification" element={<Verification />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
