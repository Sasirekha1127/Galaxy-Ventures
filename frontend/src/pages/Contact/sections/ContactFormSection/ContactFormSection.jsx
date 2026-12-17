import { PropertyManagementCard } from '../../../../components/layout/PropertyManagementPopup/PropertyManagementPopup';
import useUnconnectedForm from '../../../../hooks/useUnconnectedForm';
import './ContactFormSection.css';

const fields = [
  { name: 'name', type: 'text', placeholder: 'Your Name', icon: 'fa-user' },
  { name: 'email', type: 'email', placeholder: 'Email Address', icon: 'fa-envelope' },
  { name: 'phone', type: 'text', placeholder: 'Phone Number', icon: 'fa-phone' },
  { name: 'subject', type: 'text', placeholder: 'Subject', icon: 'fa-subscript' },
];

export default function ContactFormSection() {
  const { handleSubmit, notice } = useUnconnectedForm();

  return (
    <section className="renvia-contact_three pt-80 pb-120">
      <div className="container">
        <div className="row gy-4 align-items-stretch">
          <div className="col-lg-5" data-aos="fade-up" data-aos-duration="900">
            <PropertyManagementCard embedded />
          </div>

          <div className="col-lg-7" data-aos="fade-up" data-aos-duration="1000">
            <div className="contact-wrapper h-100">
              <h3>Get In Touch</h3>
              <form id="contact-form" className="contact-form" onSubmit={handleSubmit}>
                <div className="row">
                  {fields.map(({ name, type, placeholder, icon }) => (
                    <div className="col-lg-6" key={name}>
                      <div className="form-group">
                        <label htmlFor={name}>
                          <i className={`far ${icon}`} />
                        </label>
                        <input
                          id={name}
                          type={type}
                          className="form_control"
                          placeholder={placeholder}
                          aria-label={placeholder}
                          name={name}
                          required
                        />
                      </div>
                    </div>
                  ))}
                  <div className="col-lg-12">
                    <div className="form-group">
                      <label htmlFor="message">
                        <i className="far fa-pen" />
                      </label>
                      <textarea
                        id="message"
                        className="form_control"
                        placeholder="Message"
                        aria-label="Message"
                        name="message"
                        rows={5}
                        cols={8}
                      />
                    </div>
                  </div>
                  <div className="col-lg-12">
                    <div className="form-group text-center mb-0">
                      <button className="theme-btn style-one">
                        Send Message
                        <i className="far fa-arrow-right" />
                      </button>
                      {notice && <p role="status">{notice}</p>}
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
