const repositories = {
    linux: { name: 'Portfolio-site-arch-linux_style', file: 'src/App.jsx' },
    regular: { name: 'portfolio-site', file: 'pages/index.tsx' },
};

function repositoryFor(selection) {
    return selection === 'regular' ? repositories.regular : repositories.linux;
}

export function sourceFile(selection, file) {
    const path = `jeevanu345/${repositoryFor(selection).name}`;
    const name = file.split('/').map(encodeURIComponent).join('/');
    return {
        raw: `https://raw.githubusercontent.com/${path}/main/${name}`,
        github: `https://github.com/${path}/blob/main/${name}`,
        editor: `https://github1s.com/${path}/blob/main/${name}`,
    };
}

export function sourceWorkspace(selection) {
    const { name, file } = repositoryFor(selection);
    const path = `jeevanu345/${name}`;
    return {
        file,
        repository: `https://github.com/${path}`,
        tree: `https://api.github.com/repos/${path}/git/trees/main?recursive=1`,
        ...sourceFile(selection, file),
    };
}

export function canPreview(file) {
    // Legacy imports contain project notes that are not part of the portfolio.
    if (file === 'source.md' || file === 'fix_projects.js') return false;
    return /\.(?:[cm]?[jt]sx?|json|css|html|mdx?|yml|yaml|svg|txt|sh|lock|gitignore|gitattributes)$/i.test(file) ||
        file.split('/').at(-1) === 'LICENSE';
}
