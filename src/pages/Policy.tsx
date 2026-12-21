import type { ReactNode } from 'react';

type PolicyProps = {
  title: string;
  children: ReactNode;
};

export function PolicyPage({ title, children }: PolicyProps) {
  return (
    <main className="page policy-page">
      <header className="page-hero">
        <p className="eyebrow">Haus of Sauce</p>
        <h1>{title}</h1>
      </header>
      <div className="policy-copy">{children}</div>
    </main>
  );
}

export function Accessibility() {
  return (
    <PolicyPage title="Accessibility">
      <p>
        At Haus of Sauce, we believe there is room at the table for everyone. We are
        continually working to improve the accessibility of our website. If you are
        experiencing any difficulty navigating our site or completing an order, please
        contact us directly at info@hausofsauce.com, and our team will personally
        assist you.
      </p>
    </PolicyPage>
  );
}

export function Privacy() {
  return (
    <PolicyPage title="Privacy Policy">
      <p>
        At Haus of Sauce, we highly value and respect your privacy. This privacy
        policy explains how we collect, use, and safeguard your personal information
        when you engage with our website and services.
      </p>
      <h2>Information Collection</h2>
      <p>
        We collect personal information from you when you voluntarily provide it to
        us. This may include your name, contact details, and other relevant
        information necessary to provide you with our services.
      </p>
      <h2>Information Sharing</h2>
      <p>
        We do not sell, trade, or rent your information to third parties. We may
        share information with trusted partners and service providers who assist us
        in delivering our services.
      </p>
      <h2>Cookies</h2>
      <p>
        Our website may use cookies and similar tracking technologies to enhance the
        browsing experience and collect information about usage patterns.
      </p>
    </PolicyPage>
  );
}

export function Terms() {
  return (
    <PolicyPage title="Terms and Conditions">
      <p>
        These terms and conditions outline the rules and regulations for using our
        website and services. You agree to accept and comply with these terms by
        accessing this website and using our services.
      </p>
      <h2>Use of Website</h2>
      <p>
        Haus Of Sauce grants you a limited, non-exclusive, and revocable license to
        access and use our website for personal and non-commercial purposes.
      </p>
      <h2>Payments and Fees</h2>
      <p>
        You agree to pay all applicable fees if you purchase through our website.
        Payments are processed through secure third-party payment processors. This
        redesign prototype does not process payments.
      </p>
      <h2>Contact</h2>
      <p>If you have any questions, get in touch at info@hausofsauce.com.</p>
    </PolicyPage>
  );
}

export function Refunds() {
  return (
    <PolicyPage title="Refund Policy">
      <p>
        If you would like to return unused merchandise (not sauce) within 14 days,
        please contact info@hausofsauce.com to initiate the return. Haus of Sauce
        sauce is not available for returns and exchanges.
      </p>
      <h2>Damaged and Incorrect Orders</h2>
      <p>
        If your item arrived damaged, or you received an incorrect item, please email
        photos to info@hausofsauce.com. Once we receive the photos, we will ship you
        a replacement.
      </p>
      <h2>Delayed and Lost Orders</h2>
      <p>
        Orders ship USPS Priority Mail and should arrive on average within 5 business
        days. If 2 weeks have passed and your order is still missing, contact USPS
        and then email info@hausofsauce.com.
      </p>
    </PolicyPage>
  );
}
