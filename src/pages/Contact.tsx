import { FormEvent, useState } from 'react';
import { brand } from '../data/catalog';

export default function Contact() {
  const [sent, setSent] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '');
    const email = String(data.get('email') || '');
    const message = String(data.get('message') || '');
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${brand.email}?subject=${encodeURIComponent('Haus of Sauce enquiry')}&body=${body}`;
    setSent(true);
  };

  return (
    <main className="page contact-page">
      <header className="page-hero" data-reveal>
        <p className="eyebrow">Contact</p>
        <h1>Let’s talk.</h1>
        <p>Please let us know what's on your mind. Have a question for us? Ask away.</p>
      </header>
      <div className="contact-layout">
        <form onSubmit={onSubmit} className="stack-form">
          <label>
            Name
            <input name="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Message
            <textarea name="message" rows={6} required />
          </label>
          <button className="btn btn-solid" type="submit">
            Email Haus of Sauce
          </button>
          {sent ? (
            <p>Your email app should open with the message addressed to {brand.email}.</p>
          ) : null}
        </form>
        <aside>
          <h2>Contact details</h2>
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
          <a href={brand.instagram} target="_blank" rel="noreferrer">
            Instagram @hausofsauce_
          </a>
          <a href={brand.facebook} target="_blank" rel="noreferrer">
            Facebook
          </a>
        </aside>
      </div>
    </main>
  );
}
