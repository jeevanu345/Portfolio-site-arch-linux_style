// What a fresh Arch install prints, kept apart from the window that draws it.
export const promptFor = (directory) => `[jeevan@archlinux ${directory}]$`;

export const titleFor = (directory) =>
    `jeevan@archlinux:${directory === '~' ? '~' : `~/${directory}`}`;

// GNU ls quotes names that contain spaces.
export const quoteName = (name) => (/[\s'"]/.test(name) ? `'${name}'` : name);

export const errors = {
    unknown: (name) => `bash: ${name}: command not found`,
    cd: (path) => `bash: cd: ${path}: No such file or directory`,
    ls: (path) => `ls: cannot access '${path}': No such file or directory`,
    mkdir: 'mkdir: missing operand',
    sudo: 'jeevan is not in the sudoers file.',
};

export function uptime(milliseconds) {
    const minutes = Math.floor(milliseconds / 60000);
    const [count, unit] = minutes ? [minutes, 'min'] : [Math.floor(milliseconds / 1000), 'sec'];
    return `${count} ${unit}${count === 1 ? '' : 's'}`;
}

// The Arch logo as neofetch draws it (MIT licensed).
export const archLogo = [
    "                  -`",
    "                 .o+`",
    "                `ooo/",
    "               `+oooo:",
    "              `+oooooo:",
    "              -+oooooo+:",
    "            `/:-:++oooo+:",
    "           `/++++/+++++++:",
    "          `/++++++++++++++:",
    "         `/+++ooooooooooooo/`",
    "        ./ooosssso++osssssso+`",
    "       .oossssso-````/ossssss+`",
    "      -osssssso.      :ssssssso.",
    "     :osssssss/        osssso+++.",
    "    /ossssssss/        +ssssooo/-",
    "  `/ossssso+/:-        -:/+osssso+-",
    " `+sso+:-`                 `.-/+oso:",
    "`++:.                           `-/+/",
    ".`                                 `/",
].join('\n');
