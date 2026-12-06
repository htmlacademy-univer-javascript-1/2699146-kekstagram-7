import { generatePhotos } from './data.js';
import { renderThumbnails } from './thumbnail.js';
import { initUploadForm } from './form.js';

renderThumbnails(generatePhotos());
initUploadForm();
