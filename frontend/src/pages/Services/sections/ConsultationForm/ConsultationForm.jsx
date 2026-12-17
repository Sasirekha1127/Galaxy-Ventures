import useUnconnectedForm from '../../../../hooks/useUnconnectedForm';
import './ConsultationForm.css';

const fields = [
  { label: 'Full Name*', type: 'text', name: 'name' },
  { label: 'Email Address*', type: 'email', name: 'email' },
  { label: 'Property Management Service Needed*', type: 'text', name: 'cname' },
];

export default function ConsultationForm() {
  const { handleSubmit, notice } = useUnconnectedForm();

  return (
    <div className="contact-form-wrapper" data-aos="fade-up" data-aos-duration="1200">
      <h4>Send Us a Message</h4>
      <form onSubmit={handleSubmit}>
        <div className="row">
          {fields.map(({ label, type, name }) => (
            <div className="col-lg-12" key={name}>
              <div className="form-group">
                <label htmlFor={`consult-${name}`}>{label}</label>
                <input
                  id={`consult-${name}`}
                  type={type}
                  className="form_control"
                  placeholder={label}
                  name={name}
                  required
                />
              </div>
            </div>
          ))}
          <div className="col-lg-12">
            <div className="form-group">
              <label htmlFor="consult-message">Message*</label>
              <textarea
                id="consult-message"
                className="form_control"
                name="message"
                placeholder="Write Your Message Here"
                rows={4}
              />
            </div>
          </div>
          <div className="col-lg-12">
            <div className="form-group">
              <button className="theme-btn style-one">
                Send A Request
                <i className="far fa-arrow-right" />
              </button>
              {notice && <p role="status">{notice}</p>}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
