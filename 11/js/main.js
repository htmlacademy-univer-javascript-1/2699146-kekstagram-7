import { getData } from './api.js';
import { renderThumbnails } from './thumbnail.js';
import { initUploadForm } from './form.js';
import { showAlert } from './message.js';

initUploadForm();

getData()
  .then((photos) => {
    renderThumbnails(photos);
  })
  .catch((err) => {
    showAlert(err.message);
  });
