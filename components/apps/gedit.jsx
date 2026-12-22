import React, { Component } from 'react';
import ReactGA from 'react-ga4';
import emailjs from '@emailjs/browser';

import { Send, Save, SpellCheck, Mail } from 'lucide-react';
import { draftFields } from '../../lib/draft.mjs';

const draftKey = 'arch.mail.draft';

export class Gedit extends Component {
    state = { sending: false, status: '', error: false };
    sending = false;

    componentDidMount() {
        try {
            const saved = sessionStorage.getItem(draftKey);
            if (!saved) return;
            const fields = draftFields(JSON.parse(saved));
            for (const [key, value] of Object.entries(fields)) {
                this.form.elements.namedItem(key).value = value;
            }
            this.setState({ status: 'Draft restored' });
        } catch {
            // Storage may be unavailable in private browsing.
        }
    }

    save = () => {
        if (this.sending) return;
        try {
            const data = draftFields(Object.fromEntries(new FormData(this.form)));
            sessionStorage.setItem(draftKey, JSON.stringify(data));
            this.setState({ status: 'Draft saved in this tab', error: false });
        } catch {
            this.setState({ status: 'Could not save this draft in your browser.', error: true });
        }
    };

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
            try { sessionStorage.removeItem(draftKey); } catch { /* storage disabled */ }
            this.setState({ status: 'Message sent successfully. Thank you for reaching out!', error: false });
            ReactGA.event({ category: 'Contact', action: 'Message sent' });
        } catch {
            this.setState({ status: 'Message could not be sent. Your message is still here. Please try again.', error: true });
        } finally {
            this.sending = false;
            this.setState({ sending: false });
        }
    };

    render() {
        const { sending, status, error, spellOff } = this.state;
        return (
            <form className="composer" ref={node => { this.form = node; }}
                onSubmit={this.sendMessage}
                onInput={() => status && this.setState({ status: '', error: false })}
                onKeyDown={event => {
                    if (!(event.ctrlKey || event.metaKey)) return;
                    if (event.key.toLowerCase() === 's') {
                        event.preventDefault();
                        this.save();
                    }
                }}>
                <div className="compose-tools">
                    <button type="submit" disabled={sending}>
                        <Send size={17} />{sending ? 'Sending…' : 'Send'}
                    </button>
                    <button type="button" disabled={sending} onClick={this.save} title="Save draft in this tab">
                        <Save size={17} />Save Draft
                    </button>
                    <button type="button" aria-pressed={!spellOff}
                        onClick={() => this.setState({ spellOff: !spellOff })}>
                        <SpellCheck size={18} />Spelling
                    </button>
                </div>
                <div className="compose-row">
                    <span>From</span>
                    <div className="sender-fields">
                        <input aria-label="Name" name="name" placeholder="Your name" autoComplete="name" maxLength={100} required readOnly={sending} />
                        <input aria-label="Email" name="email" placeholder="you@example.com" autoComplete="email" type="email" maxLength={254} required readOnly={sending} />
                    </div>
                </div>
                <div className="compose-row">
                    <span>To</span>
                    <a className="recipient" href="mailto:jeevanu345@gmail.com">
                        <Mail size={14} /> Jeevan U &lt;jeevanu345@gmail.com&gt;
                    </a>
                </div>
                <label className="compose-row"><span>Subject</span>
                    <input name="subject" spellCheck={!spellOff} maxLength={200} required readOnly={sending} />
                </label>
                <textarea aria-label="Message" name="message" placeholder="Write your message…"
                    spellCheck={!spellOff} maxLength={5000} required readOnly={sending} />
                <div className="compose-status">
                    <span role={error ? 'alert' : 'status'}>{status || (sending ? 'Sending…' : 'Plain text')}</span>
                    <a href="https://www.linkedin.com/in/jeevanu345/">LinkedIn ↗</a>
                </div>
            </form>
        );
    }
}

export default Gedit;
export const displayGedit = () => <Gedit />;
