import React, { useState } from 'react';
import Projects from './projects';
import { readPreference, writePreference } from '../../lib/preferences';

const sections = {
    about: About,
    education: Education,
    skills: Skills,
    projects: Projects,
    resume: Resume,
};

export default function AboutJeevanUGowda() {
    const [tab, setTab] = useState(() => {
        const saved = readPreference('about-section');
        return Object.hasOwn(sections, saved) ? saved : 'about';
    });
    const Content = sections[tab];
    return (
        <div className="about-app">
            <nav>
                {Object.keys(sections).map((id) => (
                    <button
                        key={id}
                        aria-pressed={id === tab}
                        onClick={() => {
                            setTab(id);
                            writePreference('about-section', id);
                        }}
                    >
                        {id}
                    </button>
                ))}
            </nav>
            <div className="about-body" key={tab}>
                <Content />
            </div>
        </div>
    );
}
export const displayAboutJeevanUGowda = () => <AboutJeevanUGowda />;

function About() {
    return (
        <section className="bio">
            <img
                width="90"
                height="90"
                src="/images/logos/bitmoji.png"
                alt="Jeevan U"
            />
            <h2>Jeevan U</h2>
            <p>Software engineer in Bengaluru, India</p>
            <h3>Experience</h3>
            <p>
                Software Development Engineer Intern at{' '}
                <a
                    href="https://www.brillio.com/"
                    target="_blank"
                    rel="noreferrer"
                >
                    Brillio
                </a>
                , working on AI platforms.
            </p>
            <h3>Outside of code</h3>
            <p>
                I sing, play guitar and enjoy football. I speak Kannada, English
                and Hindi.
            </p>
            <h3>Contact</h3>
            <a href="mailto:jeevanu345@gmail.com">jeevanu345@gmail.com</a>
        </section>
    );
}
function Education() {
    return (
        <section className="bio">
            <h2>Education</h2>
            <h3>B.M.S. College of Engineering, VTU</h3>
            <p>Bengaluru · 2022–2026</p>
            <p>
                Bachelor of Engineering in Information Science &amp; Engineering
            </p>
            <h3>Class XII</h3>
            <p>Karnataka State Board · 2022</p>
            <h3>Class X</h3>
            <p>CBSE · 2020</p>
        </section>
    );
}
function Skills() {
    return (
        <section className="bio">
            <h2>Technical skills</h2>
            <h3>Languages</h3>
            <p>Rust, Python, C++, C, Java, JavaScript, TypeScript</p>
            <h3>Web and data</h3>
            <p>
                React, Node.js, Express, Tailwind CSS, HTML, CSS, MySQL,
                PostgreSQL, MongoDB
            </p>
            <h3>AI and machine learning</h3>
            <p>
                LangChain, retrieval-augmented generation, knowledge graphs,
                Chroma, FAISS, local language models
            </p>
            <h3>Cloud and infrastructure</h3>
            <p>Linux, Docker, Kubernetes, AWS, DNS, HTTP and TCP/IP</p>
            <h3>Teamwork</h3>
            <p>
                Communication, critical thinking and analytical problem solving
            </p>
        </section>
    );
}
function Resume() {
    return (
        <article className="resume-body">
            <section className="bio">
                <h2>Jeevan U Gowda</h2>
                <p>Software engineer · Bengaluru, India</p>
                <a
                    href="https://jeevanu.com/resume"
                    target="_blank"
                    rel="noreferrer"
                >
                    Open printable resume ↗
                </a>
            </section>
            <Education />
            <Skills />
        </article>
    );
}
