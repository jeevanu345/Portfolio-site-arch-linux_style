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
    const [switched, setSwitched] = useState(false);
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
                            setSwitched(true);
                            writePreference('about-section', id);
                        }}
                    >
                        {id}
                    </button>
                ))}
            </nav>
            <div className="about-body" key={tab} data-switched={switched || undefined}>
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
        <>
            <div className=" font-medium relative text-2xl mt-2 md:mt-4 mb-4">
                Education
                <div className="absolute pt-px bg-white mt-px top-full w-full">
                    <div className="bg-white absolute rounded-full p-0.5 md:p-1 top-0 transform -translate-y-1/2 left-full"></div>
                    <div className="bg-white absolute rounded-full p-0.5 md:p-1 top-0 transform -translate-y-1/2 right-full"></div>
                </div>
            </div>
            <ul className=" w-10/12  mt-4 ml-4 px-0 md:px-1">
                <li className="list-disc">
                    <div className=" text-lg md:text-xl text-left font-bold leading-tight">
                        B.M.S College of Engineering, VTU – Bengaluru
                    </div>
                    <div className=" text-sm text-gray-400 mt-0.5">Aug 2022 - Sep 2026</div>
                    <div className=" text-sm md:text-base">Bachelor of Engineering in Information Science & Engineering</div>
                </li>
                <li className="list-disc mt-5">
                    <div className=" text-lg md:text-xl text-left font-bold leading-tight">
                        12th Grade (Karnataka State Board)
                    </div>
                </li>
                <li className="list-disc mt-5">
                    <div className=" text-lg md:text-xl text-left font-bold leading-tight">
                        10th Grade (CBSE Board)
                    </div>
                </li>
            </ul>
        </>
    )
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
