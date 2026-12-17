import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import About from '../pages/About/About';
import Blogs from '../pages/Blogs/Blogs';
import Contact from '../pages/Contact/Contact';
import Home from '../pages/Home/Home';
import Services from '../pages/Services/Services';
import { PATHS } from './paths';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path={PATHS.home} element={<Home />} />
        <Route path={PATHS.about} element={<About />} />
        <Route path={PATHS.services} element={<Services />} />
        <Route path={PATHS.blogs} element={<Blogs />} />
        <Route path={PATHS.contact} element={<Contact />} />
        <Route path="*" element={<Navigate to={PATHS.home} replace />} />
      </Route>
    </Routes>
  );
}
