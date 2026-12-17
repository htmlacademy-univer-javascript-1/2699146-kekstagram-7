import { getData } from './api.js';
import { renderThumbnails } from './thumbnail.js';
import { initUploadForm } from './form.js';
import { showAlert } from './message.js';
import { initFilters } from './filter.js';
import { debounce } from './util.js';

initUploadForm();

getData()
  .then((photos) => {
    const debouncedRenderThumbnails = debounce(renderThumbnails);
    initFilters(photos, debouncedRenderThumbnails);
    renderThumbnails(photos);
  })
  .catch((err) => {
    showAlert(err.message);
  });
