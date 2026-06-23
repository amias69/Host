/**
 * Shared utility functions extracted from viewer.mjs to eliminate code
 * duplication across PDF viewer components.
 */

/**
 * Creates a standard tree item DOM structure used by BaseTreeViewer subclasses.
 * @returns {{ div: HTMLDivElement, element: HTMLAnchorElement }}
 */
export function createTreeItem() {
  const div = document.createElement("div");
  div.className = "treeItem";
  const element = document.createElement("a");
  div.append(element);
  return { div, element };
}

/**
 * Generates the `eventDetails` descriptor for editor annotation toolbar buttons.
 * All six toolbar editor buttons share the identical pattern of reading their
 * toggled state and mapping it to an AnnotationEditorType.
 *
 * @param {HTMLElement} buttonElement - the toolbar button DOM element
 * @param {number} editorType - the AnnotationEditorType constant for this mode
 * @param {number} noneType - AnnotationEditorType.NONE
 * @returns {{ get mode(): number }}
 */
export function makeEditorModeDetails(buttonElement, editorType, noneType) {
  return {
    get mode() {
      const { classList } = buttonElement;
      return classList.contains("toggled") ? noneType : editorType;
    }
  };
}

/**
 * Guards against a missing pdfPage in draw() methods.
 * Three renderers (PDFThumbnailView, DetailView, PDFPageView) duplicate
 * the same null-check-and-throw sequence.
 *
 * @param {Object|null} pdfPage
 * @param {{ renderingState: number }} instance - the object whose
 *   renderingState should be set to FINISHED when pdfPage is missing
 * @param {number} finishedState - the RenderingStates.FINISHED value
 * @throws {Error} if pdfPage is falsy
 */
export function ensurePdfPage(pdfPage, instance, finishedState) {
  if (!pdfPage) {
    instance.renderingState = finishedState;
    throw new Error("pdfPage is not loaded");
  }
}

/**
 * Prevents the browser context menu on a dialog element, except when the
 * event target is a specific allowed element (typically a textarea).
 * Used identically by NewAltTextManager, AltTextManager, and CommentManager.
 *
 * @param {HTMLDialogElement} dialog
 * @param {HTMLElement} allowedTarget - element on which the context menu
 *   should still work (e.g. a textarea)
 */
export function preventContextMenuOutside(dialog, allowedTarget) {
  dialog.addEventListener("contextmenu", event => {
    if (event.target !== allowedTarget) {
      event.preventDefault();
    }
  });
}

