// The commands the Sequoia terminal understands. Ones with `ask` send that question.
export const commands = [
    { name: '/projects', help: 'What has Jeevan built?', ask: 'What has Jeevan built?' },
    { name: '/tapcart', help: 'How does TapCart work?', ask: 'How does TapCart work?' },
    { name: '/raftkv', help: 'Where can I find RaftKV?', ask: 'Where can I find RaftKV?' },
    { name: '/sources', help: 'open the project pages', url: 'https://jeevanu.com/projects' },
    { name: '/retry', help: 'ask the last question again' },
    { name: '/clear', help: 'start a new chat' },
    { name: '/help', help: 'list the commands' },
];

// A single word starting with "/" is a command being typed.
export const matchCommands = (input) =>
    /^\/\S*$/.test(input) ? commands.filter((command) => command.name.startsWith(input.toLowerCase())) : [];
