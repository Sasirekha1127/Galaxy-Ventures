import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  ClipboardList,
  FileText,
  Handshake,
  Images,
  Mail,
  MessageSquareQuote,
} from 'lucide-react';
import { dashboardApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .getSummary()
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <p className="gv-muted">Loading dashboard metrics...</p>;
  if (!data) return <p className="gv-muted">Unable to load dashboard summary.</p>;

  const { counts, recentContactEnquiries, recentQuoteEnquiries } = data;
  const mediaMb = ((counts.media.totalBytes || 0) / (1024 * 1024)).toFixed(2);

  const cards = [
    {
      label: 'Services',
      value: counts.services.total,
      sub: `${counts.services.active} active`,
      icon: Briefcase,
      to: '/services',
    },
    {
      label: 'Blog Articles',
      value: counts.blogs.total,
      sub: `${counts.blogs.published} published`,
      icon: FileText,
      to: '/blogs',
    },
    {
      label: 'Testimonials',
      value: counts.testimonials.total,
      sub: `${counts.testimonials.active} active`,
      icon: MessageSquareQuote,
      to: '/testimonials',
    },
    {
      label: 'Media Library',
      value: counts.media.total,
      sub: `${mediaMb} MB stored`,
      icon: Images,
      to: '/media',
    },
    {
      label: 'Contact Enquiries',
      value: counts.contactEnquiries.total,
      sub: `${counts.contactEnquiries.new} new · ${counts.contactEnquiries.inReview} in review`,
      icon: Mail,
      to: '/enquiries/contact',
    },
    {
      label: 'Quote Enquiries',
      value: counts.quoteEnquiries.total,
      sub: `${counts.quoteEnquiries.new} new · ${counts.quoteEnquiries.quoted} quoted`,
      icon: ClipboardList,
      to: '/enquiries/quote',
    },
    {
      label: 'NRI Enquiries',
      value: counts.nriEnquiries?.total ?? 0,
      sub: `${counts.nriEnquiries?.new ?? 0} new · ${counts.nriEnquiries?.inProgress ?? 0} in progress`,
      icon: ClipboardList,
      to: '/enquiries/nri',
    },
    {
      label: 'Partner Enquiries',
      value: counts.partnerEnquiries?.total ?? 0,
      sub: `${counts.partnerEnquiries?.new ?? 0} new · ${counts.partnerEnquiries?.partnered ?? 0} partnered`,
      icon: Handshake,
      to: '/enquiries/partner',
    },
  ];

  return (
    <div>
      <div className="gv-stats-grid">
        {cards.map(({ label, value, sub, icon: Icon, to }) => (
          <Link to={to} className="gv-stat-card" key={label}>
            <div>
              <div className="gv-stat-card__label">{label}</div>
              <div className="gv-stat-card__value">{value}</div>
              <div className="gv-stat-card__sub">{sub}</div>
            </div>
            <div className="gv-stat-card__icon">
              <Icon size={20} />
            </div>
          </Link>
        ))}
      </div>

      <div className="gv-grid-2">
        <section className="gv-card">
          <div className="gv-card-header">
            <h3>Recent Contact Enquiries</h3>
            <Link to="/enquiries/contact" className="gv-btn gv-btn--secondary gv-btn--sm">
              View All
            </Link>
          </div>
          {recentContactEnquiries.length === 0 ? (
            <p className="gv-muted">No contact enquiries submitted yet.</p>
          ) : (
            <div className="gv-table-wrap">
              <table className="gv-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Service</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentContactEnquiries.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                          {item.phone}
                        </div>
                      </td>
                      <td>{item.service_name}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="gv-card">
          <div className="gv-card-header">
            <h3>Recent Quote Modal Enquiries</h3>
            <Link to="/enquiries/quote" className="gv-btn gv-btn--secondary gv-btn--sm">
              View All
            </Link>
          </div>
          {recentQuoteEnquiries.length === 0 ? (
            <p className="gv-muted">No quote modal enquiries submitted yet.</p>
          ) : (
            <div className="gv-table-wrap">
              <table className="gv-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Location</th>
                    <th>Service</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentQuoteEnquiries.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                          {item.phone}
                        </div>
                      </td>
                      <td>
                        {item.city}, {item.district}
                      </td>
                      <td>{item.service_name}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
