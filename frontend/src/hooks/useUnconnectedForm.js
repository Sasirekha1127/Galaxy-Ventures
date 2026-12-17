import { useState } from 'react';

/**
 * The enquiry forms have no backend yet (the template pointed at a missing contact.php).
 * Replace the body of handleSubmit with your API call when you add one.
 */
export default function useUnconnectedForm() {
  const [notice, setNotice] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setNotice('Online enquiries are not connected yet. Please call or email us instead.');
  };

  return { handleSubmit, notice };
}
