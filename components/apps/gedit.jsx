import React, { Component } from 'react';
import ReactGA from 'react-ga4';
import emailjs from '@emailjs/browser';

export class Gedit extends Component {
    state = { sending: false, status: '', error: false };
    sending = false;

    sendMessage = async (event) => {
        event.preventDefault();
        if (this.sending) return;
        const form = event.currentTarget;
        const fields = new FormData(form);
        const name = String(fields.get('name') || '').trim();
        const email = String(fields.get('email') || '').trim();
        const subject = String(fields.get('subject') || '').trim();
        const message = String(fields.get('message') || '').trim();
        if (!name || !email || !subject || !message || !form.reportValidity()) {
            this.setState({ status: 'Please enter your name, email, subject, and message.', error: true });
            return;
        }

        this.sending = true;
        this.setState({ sending: true, status: '', error: false });
        try {
            // Public browser identifiers; the template fixes the recipient inbox.
            await emailjs.send('service_h0ee3dl', 'template_58dt1zc', {
                from_name: name,
                reply_to: email,
                subject,
                message,
                social_id: 'Not provided',
                site_url: 'https://portfolio-site-arch-linux-style.vercel.app/',
            }, 'U1nZSdwZnpvjua1Xu');
            form.reset();
            this.setState({ status: 'Message sent successfully. Thank you for reaching out!', error: false });
            ReactGA.event({ category: 'Contact', action: 'Message sent' });
        } catch {
            this.setState({ status: 'Message could not be sent. Your message is still here; please try again.', error: true });
        } finally {
            this.sending = false;
            this.setState({ sending: false });
        }
    };

    render() {
        return (
            <form onSubmit={this.sendMessage} className="arch-contact">
                <p>Reach out about engineering work, research, or collaboration.</p>
                <div className="arch-project-links">
                    <a href="mailto:jeevanu345@gmail.com">jeevanu345@gmail.com</a>
                    <a href="https://www.linkedin.com/in/jeevanu345/">LinkedIn ↗</a>
                </div>
                <div className="arch-contact-fields">
                    <label>Name <input name="name" autoComplete="name" maxLength={100} required /></label>
                    <label>Email <input name="email" autoComplete="email" type="email" maxLength={254} required /></label>
                </div>
                <label>Subject <input name="subject" maxLength={200} required /></label>
                <label>Message <textarea name="message" rows="4" maxLength={5000} required /></label>
                <div className="arch-actions">
                    <button type="submit" disabled={this.state.sending}>{this.state.sending ? 'Sending…' : 'Send message'}</button>
                </div>
                {this.state.status && <p role={this.state.error ? 'alert' : 'status'}>{this.state.status}</p>}
            </form>
        );
    }
}

export default Gedit;
export const displayGedit = () => <Gedit />;
