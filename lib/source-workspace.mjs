const repositories = {
    linux: { name: 'Portfolio-site-arch-linux_style', file: 'src/App.jsx' },
    regular: { name: 'portfolio-site', file: 'pages/index.tsx' },
};

export function sourceWorkspace(selection) {
    const { name, file } = selection === 'regular' ? repositories.regular : repositories.linux;
    const path = `jeevanu345/${name}`;
    return {
        file,
        raw: `https://raw.githubusercontent.com/${path}/main/${file}`,
        repository: `https://github.com/${path}`,
        editor: `https://github1s.com/${path}/blob/main/${file}`,
    };
}
