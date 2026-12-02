'use strict';

// Tag: {% pdf file [height] %}
// file: a file in the post asset folder (e.g. text.pdf) or a site path (e.g. /files/CV.pdf)
// height: CSS height of the reader (default 85vh)
// The PDF is shown in the PDF.js viewer vendored at source/pdfjs.
// The viewer only opens PDFs served from the same origin as the viewer.
// This file was written by Claude Opus 5.5. Use with caution

/** @type {(path: string) => string} */
const urlFor = hexo.extend.helper.get('url_for').bind(hexo);
const PostAsset = hexo.model('PostAsset');
/** @type {string} */
const VIEWER_PATH = '/pdfjs/web/viewer.html';

/**
 * @param {string} s
 * @returns {string}
 */
function escapeAttr(s) {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

hexo.extend.tag.register('pdf', function (/** @type {string[]} */ args) {
  /** @type {string | undefined} */
  const file = args[0];
  /** @type {string} */
  const height = args[1] || '85vh';
  if (!file) {
    throw new Error(`pdf tag: missing file argument in ${this.source}`);
  }

  /** @type {string} */
  let pdfUrl;
  if (file.startsWith('/')) {
    pdfUrl = urlFor(file);
  } else {
    const asset = PostAsset.findOne({ post: this._id, slug: file });
    if (!asset) {
      throw new Error(`pdf tag: "${file}" is not in the asset folder of ${this.source}`);
    }
    pdfUrl = urlFor(asset.path);
  }

  /** @type {string} */
  const viewerUrl = `${urlFor(VIEWER_PATH)}?file=${encodeURIComponent(pdfUrl)}`;
  /** @type {string} */
  const name = escapeAttr(file.split('/').pop() || file);

  return `<div class="pdf-reader">`
    + `<iframe src="${escapeAttr(viewerUrl)}" title="PDF reader: ${name}" style="display:block;width:100%;height:${escapeAttr(height)};border:0;" allow="fullscreen" allowfullscreen></iframe>`
    + `<p><a href="${escapeAttr(pdfUrl)}" download>Download ${name}</a></p>`
    + `</div>`;
});
