export type ContactFormInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactField = keyof ContactFormInput;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export function validateContactForm(form: ContactFormInput): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const subject = form.subject.trim();
  const message = form.message.trim();

  if (!name) errors.name = "Please enter your name.";
  else if (name.length > 100) errors.name = "Your name must be 100 characters or fewer.";

  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!subject) errors.subject = "Please add a subject.";
  else if (subject.length > 150) errors.subject = "Your subject must be 150 characters or fewer.";

  if (!message) errors.message = "Please write a short message.";
  else if (message.length < 10) errors.message = "Your message must be at least 10 characters.";
  else if (message.length > 5000) errors.message = "Your message must be 5000 characters or fewer.";

  return errors;
}
