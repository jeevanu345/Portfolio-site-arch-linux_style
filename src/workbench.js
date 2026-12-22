import {
    initialize,
    getService,
    ICommandService,
    IEditorService,
} from '@codingame/monaco-vscode-api';
import { URI } from '@codingame/monaco-vscode-api/vscode/vs/base/common/uri';
import getWorkbench from '@codingame/monaco-vscode-workbench-service-override';
import getExplorer from '@codingame/monaco-vscode-explorer-service-override';
import getConfiguration, {
    initUserConfiguration,
} from '@codingame/monaco-vscode-configuration-service-override';
import getTheme from '@codingame/monaco-vscode-theme-service-override';
import getSearch from '@codingame/monaco-vscode-search-service-override';
import getLanguages from '@codingame/monaco-vscode-languages-service-override';
import getKeybindings from '@codingame/monaco-vscode-keybindings-service-override';
import getQuickAccess from '@codingame/monaco-vscode-quickaccess-service-override';
import getTextmate from '@codingame/monaco-vscode-textmate-service-override';
import getModel from '@codingame/monaco-vscode-model-service-override';
import {
    RegisteredFileSystemProvider,
    RegisteredReadOnlyFile,
    registerFileSystemOverlay,
} from '@codingame/monaco-vscode-files-service-override';
import '@codingame/monaco-vscode-theme-defaults-default-extension';
import '@codingame/monaco-vscode-theme-seti-default-extension';
import '@codingame/monaco-vscode-javascript-default-extension';
import '@codingame/monaco-vscode-typescript-basics-default-extension';
import '@codingame/monaco-vscode-json-default-extension';
import '@codingame/monaco-vscode-html-default-extension';
import '@codingame/monaco-vscode-css-default-extension';
import '@codingame/monaco-vscode-markdown-basics-default-extension';
import EditorWorker from '@codingame/monaco-vscode-api/workers/editor.worker?worker';
import TextMateWorker from '@codingame/monaco-vscode-textmate-service-override/worker?worker';
import FileSearchWorker from '@codingame/monaco-vscode-search-service-override/worker?worker';
import snapshots from '../data/source-files.json';
import { sourceWorkspace, sourceFile } from '../lib/source-workspace.mjs';

window.MonacoEnvironment = {
    getWorker(_, label) {
        if (label === 'TextMateWorker') return new TextMateWorker();
        if (label === 'LocalFileSearchWorker') return new FileSearchWorker();
        return new EditorWorker();
    },
};

async function openWorkspace() {
    const target =
        new URLSearchParams(location.search).get('repo') === 'regular'
            ? 'regular'
            : 'linux';
    const { file, repository } = sourceWorkspace(target);
    const root = '/' + repository.split('/').pop();
    const fs = new RegisteredFileSystemProvider(true);
    for (const path of snapshots[target]) {
        const uri = URI.file(root + '/' + path);
        const read = async () => {
            const response = await fetch(sourceFile(target, path).raw);
            if (!response.ok)
                throw new Error('Source is unavailable for ' + path);
            return new Uint8Array(await response.arrayBuffer());
        };
        fs.registerFile(new RegisteredReadOnlyFile(uri, read, 0));
    }
    registerFileSystemOverlay(1, fs);
    await initUserConfiguration(
        JSON.stringify({
            'workbench.colorTheme': 'Default Dark Modern',
            'workbench.iconTheme': 'vs-seti',
            'workbench.startupEditor': 'none',
            'workbench.editor.enablePreview': false,
            'editor.fontSize': 14,
            'editor.minimap.enabled': innerWidth > 760,
            'editor.wordWrap': innerWidth < 640 ? 'on' : 'off',
            'files.readonlyInclude': { '**/*': true },
            'window.menuBarVisibility': 'compact',
        }),
    );
    await initialize(
        {
            ...getModel(),
            ...getConfiguration(),
            ...getKeybindings(),
            ...getLanguages(),
            ...getTextmate(),
            ...getTheme(),
            ...getQuickAccess(),
            ...getSearch(),
            ...getWorkbench(),
            ...getExplorer(),
        },
        document.getElementById('workbench'),
        {
            workspaceProvider: {
                workspace: { folderUri: URI.file(root) },
                open: async () => false,
            },
        },
    );
    document.getElementById('loading').remove();
    const commands = await getService(ICommandService);
    if (innerWidth >= 700)
        await commands.executeCommand('workbench.view.explorer');
    else await commands.executeCommand('workbench.action.closeSidebar');
    const editor = await getService(IEditorService);
    await editor.openEditor({
        resource: URI.file(root + '/' + file),
        // Loading an embedded editor must not steal focus from a desktop menu.
        options: { pinned: true, preserveFocus: window.parent !== window },
    });
}
openWorkspace().catch((error) => {
    console.error(error);
    const status = document.getElementById('loading');
    if (status)
        status.textContent =
            'Could not load VS Code. Choose Simple view below.';
});
