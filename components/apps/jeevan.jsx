import React, { useState } from 'react';
import Projects from './projects';
import { readPreference, writePreference } from '../../lib/preferences';

const tabs = [
    ['about', 'About me', About],
    ['education', 'Education', Education],
    ['skills', 'Skills', Skills],
    ['projects', 'Projects', Projects],
    ['resume', 'Resume', Resume],
];

export default function AboutJeevanUGowda() {
    const [section, setSection] = useState(() => {
        const saved = readPreference('about-section');
        return tabs.some(([id]) => id === saved) ? saved : 'about';
    });
    const Screen = tabs.find(([id]) => id === section)[2];
    return (
        <div className="arch-about">
            <nav aria-label="About sections">
                {tabs.map(([id, label]) => (
                    <button type="button" key={id} aria-pressed={section === id}
                        onClick={() => { setSection(id); writePreference('about-section', id); }}>
                        {label}
                    </button>
                ))}
            </nav>
            <div className="arch-about-body"><Screen /></div>
        </div>
    );
}

export { AboutJeevanUGowda };
export const displayAboutJeevanUGowda = () => <AboutJeevanUGowda />;

function About() {
    return (
        <div className="arch-about-profile">
            <img src="/images/logos/bitmoji.png" width="76" height="76" alt="" loading="lazy" />
            <h3>Jeevan U</h3>
            <p>I build across distributed systems, applied AI, and the web from Bengaluru, India.</p>
            <p>Outside engineering, I sing, play guitar, and follow football.</p>
            <div className="arch-project-links">
                <a href="mailto:jeevanu345@gmail.com">Email Jeevan</a>
                <a href="https://www.linkedin.com/in/jeevanu345/">LinkedIn ↗</a>
            </div>
        </div>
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
                    <div className=" text-sm text-gray-400 mt-0.5">Aug 2022 - Jun 2026</div>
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
        <>
            <div className=" font-medium relative text-2xl mt-2 md:mt-4 mb-4">
                Technical Skills
                <div className="absolute pt-px bg-white mt-px top-full w-full">
                    <div className="bg-white absolute rounded-full p-0.5 md:p-1 top-0 transform -translate-y-1/2 left-full"></div>
                    <div className="bg-white absolute rounded-full p-0.5 md:p-1 top-0 transform -translate-y-1/2 right-full"></div>
                </div>
            </div>
            <ul className=" tracking-tight text-sm md:text-base w-10/12 emoji-list">
                <li className=" list-arrow text-sm md:text-base mt-4 leading-tight tracking-tight">
                    <div> My areas of expertise are <strong className="text-ubt-gedit-orange">AI/ML, Full Stack Development, and DevOps!</strong></div>
                </li>
            </ul>
            <div className="w-full md:w-10/12 mt-4 text-sm md:text-base">
                <div className="mt-2 text-gray-200"><strong>Languages:</strong> C++, Python, C, Java, JavaScript, HTML/CSS</div>
                <div className="mt-2 text-gray-200"><strong>Frameworks & Tools:</strong> React.js, Node.js, Express.js, LangChain, Tailwind CSS, MySQL, MongoDB, Jupyter Notebook, Framer Motion</div>
                <div className="mt-2 text-gray-200"><strong>AI/ML:</strong> RAG Pipelines, Knowledge Graphs, Vector Databases (Chroma, FAISS), LLM Integration, Scikit-learn, Pandas, NumPy, Matplotlib, Seaborn</div>
                <div className="mt-2 text-gray-200"><strong>Cloud/DevOps:</strong> AWS (EC2, S3, IAM), Docker, Kubernetes, Linux, Networking basics (DNS, HTTP, TCP/IP)</div>
            </div>
        </>
    )
}

function Resume() {
    return null;
}