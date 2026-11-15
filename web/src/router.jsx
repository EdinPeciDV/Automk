import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import RootLayout from './components/RootLayout.jsx';
import RouteError from './components/RouteError.jsx';
import { PageSkeleton } from './components/States.jsx';
import { CarCardSkeleton } from './components/CarCard.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const Vehicles = lazy(() => import('./pages/Vehicles.jsx'));
const CarDetail = lazy(() => import('./pages/CarDetail.jsx'));
const Brands = lazy(() => import('./pages/Brands.jsx'));
const HallOfIcons = lazy(() => import('./pages/HallOfIcons.jsx'));
const Offers = lazy(() => import('./pages/Offers.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const page = (Component, fallback = <PageSkeleton />) => (
  <Suspense fallback={fallback}>
    <Component />
  </Suspense>
);

function GridSkeleton() {
  return (
    <div aria-busy="true" className="container-site pt-28 tablet:pt-36">
      <div aria-hidden="true" className="space-y-3">
        <div className="skeleton-block h-3 w-24 rounded-pill" />
        <div className="skeleton-block h-12 w-3/4 rounded-xl" />
      </div>
      <div className="mt-10 grid gap-6 tablet:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <CarCardSkeleton key={i} />)}
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: page(Home, <div className="h-[100svh]" aria-busy="true" />) },
      { path: 'vetura', element: page(Vehicles, <GridSkeleton />) },
      { path: 'vetura/:id', element: page(CarDetail) },
      { path: 'markat', element: page(Brands) },
      { path: 'te-shitura', element: page(HallOfIcons, <GridSkeleton />) },
      { path: 'oferta', element: page(Offers, <GridSkeleton />) },
      { path: 'per-ne', element: page(About) },
      { path: 'kontakt', element: page(Contact) },
      { path: '*', element: page(NotFound) }
    ]
  }
], {
  future: {
    v7_relativeSplatPath: true,
    v7_fetcherPersist: true,
    v7_normalizeFormMethod: true,
    v7_partialHydration: true,
    v7_skipActionErrorRevalidation: true
  }
});
