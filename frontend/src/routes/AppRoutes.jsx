import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import About from '../pages/About/About';
import BlogDetail from '../pages/BlogDetail/BlogDetail';
import Blogs from '../pages/Blogs/Blogs';
import Contact from '../pages/Contact/Contact';
import Gallery from '../pages/Gallery/Gallery';
import Home from '../pages/Home/Home';
import NriServices from '../pages/NriServices/NriServices';
import ServiceDetail from '../pages/ServiceDetail/ServiceDetail';
import Services from '../pages/Services/Services';
import Testimonials from '../pages/Testimonials/Testimonials';
import { PATHS } from './paths';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path={PATHS.home} element={<Home />} />
        <Route path={PATHS.about} element={<About />} />
        <Route path={PATHS.services} element={<Services />} />
        <Route path={PATHS.serviceDetail} element={<ServiceDetail />} />
        <Route path={PATHS.nriServices} element={<NriServices />} />
        <Route path={PATHS.gallery} element={<Gallery />} />
        <Route path={PATHS.testimonials} element={<Testimonials />} />
        <Route path={PATHS.blogs} element={<Blogs />} />
        <Route path={PATHS.blogDetail} element={<BlogDetail />} />
        <Route path={PATHS.contact} element={<Contact />} />
        <Route path="*" element={<Navigate to={PATHS.home} replace />} />
      </Route>
    </Routes>
  );
}
