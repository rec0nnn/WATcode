/**
 * The editor features ("contributions") we load on top of Monaco's bare core.
 *
 * `monaco-editor/editor/editor.api.js` is only the core: no Find, no Format Document, no
 * toggle-comment, no right-click menu. Monaco's full bundle (`editor.main.js`) adds all of
 * those plus ~80 programming languages we don't need. Importing the features one by one gives
 * a normal code editor without the extra weight.
 */
import 'monaco-editor/editor/contrib/format/browser/formatActions.js'; // Format Document (Shift+Alt+F)
import 'monaco-editor/editor/contrib/find/browser/findController.js'; // Find / Replace (Ctrl+F / Ctrl+H)
import 'monaco-editor/editor/contrib/comment/browser/comment.js'; // Toggle comment (Ctrl+/)
import 'monaco-editor/editor/contrib/contextmenu/browser/contextmenu.js'; // Right-click menu
import 'monaco-editor/editor/contrib/bracketMatching/browser/bracketMatching.js'; // Matching bracket highlight, Ctrl+Shift+\
import 'monaco-editor/editor/contrib/folding/browser/folding.js'; // Code folding
import 'monaco-editor/editor/contrib/multicursor/browser/multicursor.js'; // Ctrl+D, Alt+click
import 'monaco-editor/editor/contrib/wordHighlighter/browser/wordHighlighter.js'; // Highlight other uses of a name
import 'monaco-editor/editor/contrib/linesOperations/browser/linesOperations.js'; // Move/copy/delete lines
import 'monaco-editor/editor/contrib/clipboard/browser/clipboard.js'; // Cut/copy/paste in the menu
import 'monaco-editor/editor/contrib/smartSelect/browser/smartSelect.js'; // Expand selection by bracket
import 'monaco-editor/editor/contrib/caretOperations/browser/caretOperations.js';
import 'monaco-editor/editor/contrib/cursorUndo/browser/cursorUndo.js';
import 'monaco-editor/editor/contrib/wordOperations/browser/wordOperations.js'; // Ctrl+Backspace etc.
import 'monaco-editor/editor/contrib/hover/browser/hoverContribution.js';
import 'monaco-editor/editor/contrib/suggest/browser/suggestController.js'; // Word-based completion
