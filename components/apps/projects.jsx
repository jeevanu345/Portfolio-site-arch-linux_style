import React from 'react';
import projects from '../../data/projects.json';

const archive = [
    {
        title: 'CalorieFit',
        art: 'apple',
        tagline:
            'A calorie tracking and nutrition app built with Node.js, Express, and PostgreSQL.',
        github_url: 'https://github.com/jeevanu345/CalorieFit',
    },
    {
        title: 'macOS Automation Tool',
        art: 'files',
        tagline:
            'An Automator workflow that runs repetitive file tasks on a schedule.',
        github_url: 'https://github.com/jeevanu345/macos-backup-automation',
    },
    {
        title: 'ML-based Stock Price Predictor',
        art: 'chart',
        tagline:
            'A Streamlit prototype that forecasts stock prices using scikit-learn.',
        github_url:
            'https://github.com/jeevanu345/ML-based-Stock-Price-Predictor',
    },
];

function Project({ project }) {
    return (
        <article className="arch-project">
            <img src={`/images/projects/${project.art}.png`} width="72" height="57" alt="" />
            {project.category && <span>{project.category}</span>}
            <h3>{project.title}</h3>
            <p>{project.tagline}</p>
            <div className="arch-project-links">
                {project.demo_url && (
                    <a
                        href={project.demo_url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={project.title + ' live demo'}
                    >
                        Live demo ↗
                    </a>
                )}
                {project.caseStudy && project.slug && (
                    <a
                        target="_blank"
                        rel="noreferrer"
                        href={`https://jeevanu.com/projects/${project.slug}`}
                        aria-label={`${project.title} case study`}
                    >
                        Case study
                    </a>
                )}
                <a
                    target="_blank"
                    rel="noreferrer"
                    href={project.github_url}
                    aria-label={`${project.title} repository`}
                >
                    Repository ↗
                </a>
            </div>
        </article>
    );
}

export default function Projects() {
    return (
        <div className="arch-projects">
            <h2>Projects</h2>
            <div className="arch-project-grid">
                {projects.map((project) => (
                    <Project project={project} key={project.github_url} />
                ))}
            </div>
            <details className="arch-project-archive">
                <summary>Earlier projects</summary>
                <div className="arch-project-grid">
                    {archive.map((project) => (
                        <Project project={project} key={project.github_url} />
                    ))}
                </div>
            </details>
        </div>
    );
}
