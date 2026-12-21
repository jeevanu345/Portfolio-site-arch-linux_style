import React from 'react';
import { ArrowUpRight, Folder, CodeXml, Mail, User, X } from 'lucide-react';

export default function Welcome({ openApp, dismiss }) {
    return (
        <section aria-label="Welcome to my desktop" className="greeting">
            <header>
                <i />
                <i />
                <i />
                <span>jeevan@archlinux ~</span>
                <button aria-label="Hide welcome" onClick={dismiss}>
                    <X size={16} />
                </button>
            </header>
            <div className="welcome-content">
                <div className="prompt">
                    <b>jeevan</b>@archlinux <em>~</em> $ <code>whoami</code>
                    <span />
                </div>
                <h1>
                    Jeevan U<span>.</span>
                </h1>
                <p>Software engineer in Bengaluru, India</p>
                <div className="welcome-actions">
                    <button onClick={() => openApp('projects')}>
                        <Folder /> Projects
                    </button>
                    <button onClick={() => openApp('about-jeevan')}>
                        <User /> About me
                    </button>
                    <button onClick={() => openApp('vscode')}>
                        <CodeXml /> VS Code
                    </button>
                    <button onClick={() => openApp('gedit')}>
                        <Mail /> Contact
                    </button>
                </div>
                <a href="https://jeevanu.com/">
                    Classic portfolio <ArrowUpRight size={16} />
                </a>
            </div>
        </section>
    );
}
