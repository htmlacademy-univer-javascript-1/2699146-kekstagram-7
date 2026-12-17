import { isEscapeKey } from './util.js';
import { resetScale } from './scale.js';
import { resetEffects } from './effect.js';
import { sendData } from './api.js';
import { showSuccessMessage, showErrorMessage } from './message.js';

const FILE_TYPES = ['jpg', 'jpeg', 'png'];
const MAX_HASHTAG_COUNT = 5;
const MAX_COMMENT_LENGTH = 140;
const VALID_HASHTAG_PATTERN = /^#[a-zа-яё0-9]{1,19}$/i;

const ErrorMessage = {
  INVALID_FORMAT: 'Хэш-тег должен начинаться с #, состоять из букв и чисел и быть не длиннее 20 символов',
  INVALID_COUNT: `Нельзя указать больше ${MAX_HASHTAG_COUNT} хэш-тегов`,
  NOT_UNIQUE: 'Хэш-теги не должны повторяться',
  INVALID_COMMENT: `Длина комментария не может составлять больше ${MAX_COMMENT_LENGTH} символов`,
};

const SubmitButtonText = {
  IDLE: 'Опубликовать',
  SENDING: 'Публикую...',
};

const bodyElement = document.body;
const formElement = document.querySelector('.img-upload__form');
const fileInputElement = formElement.querySelector('.img-upload__input');
const overlayElement = formElement.querySelector('.img-upload__overlay');
const cancelButtonElement = formElement.querySelector('.img-upload__cancel');
const hashtagsInputElement = formElement.querySelector('.text__hashtags');
const descriptionInputElement = formElement.querySelector('.text__description');
const submitButtonElement = formElement.querySelector('.img-upload__submit');
const photoPreviewElement = formElement.querySelector('.img-upload__preview img');
const effectsPreviews = formElement.querySelectorAll('.effects__preview');

const pristine = new Pristine(formElement, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

const normalizeTags = (tagString) => tagString
  .trim()
  .split(' ')
  .filter((tag) => Boolean(tag.length));

const hasValidTags = (value) => normalizeTags(value).every((tag) => VALID_HASHTAG_PATTERN.test(tag));

const hasValidCount = (value) => normalizeTags(value).length <= MAX_HASHTAG_COUNT;

const hasUniqueTags = (value) => {
  const lowerCaseTags = normalizeTags(value).map((tag) => tag.toLowerCase());
  return lowerCaseTags.length === new Set(lowerCaseTags).size;
};

const isCommentValid = (value) => value.length <= MAX_COMMENT_LENGTH;

const isTextFieldFocused = () =>
  document.activeElement === hashtagsInputElement ||
  document.activeElement === descriptionInputElement;

const blockSubmitButton = () => {
  submitButtonElement.disabled = true;
  submitButtonElement.textContent = SubmitButtonText.SENDING;
};

const unblockSubmitButton = () => {
  submitButtonElement.disabled = false;
  submitButtonElement.textContent = SubmitButtonText.IDLE;
};

const closeUploadForm = () => {
  formElement.reset();
  pristine.reset();
  resetScale();
  resetEffects();
  overlayElement.classList.add('hidden');
  bodyElement.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  cancelButtonElement.removeEventListener('click', onCancelButtonClick);
};

const openUploadForm = () => {
  overlayElement.classList.remove('hidden');
  bodyElement.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
  cancelButtonElement.addEventListener('click', onCancelButtonClick);
};

function onDocumentKeydown(evt) {
  if (isEscapeKey(evt) && !isTextFieldFocused() && !document.querySelector('.error')) {
    evt.preventDefault();
    closeUploadForm();
  }
}

function onCancelButtonClick() {
  closeUploadForm();
}

const onFileInputChange = () => {
  const file = fileInputElement.files[0];
  if (file) {
    const fileName = file.name.toLowerCase();
    const matches = FILE_TYPES.some((it) => fileName.endsWith(it));

    if (matches) {
      const url = URL.createObjectURL(file);
      photoPreviewElement.src = url;
      effectsPreviews.forEach((preview) => {
        preview.style.backgroundImage = `url('${url}')`;
      });
    }
  }
  openUploadForm();
};

const onFormSubmit = (evt) => {
  evt.preventDefault();

  if (pristine.validate()) {
    blockSubmitButton();
    sendData(new FormData(evt.target))
      .then(() => {
        closeUploadForm();
        showSuccessMessage();
      })
      .catch(() => {
        showErrorMessage();
      })
      .finally(unblockSubmitButton);
  }
};

const initUploadForm = () => {
  pristine.addValidator(hashtagsInputElement, hasValidTags, ErrorMessage.INVALID_FORMAT, 1, true);
  pristine.addValidator(hashtagsInputElement, hasUniqueTags, ErrorMessage.NOT_UNIQUE, 2, true);
  pristine.addValidator(hashtagsInputElement, hasValidCount, ErrorMessage.INVALID_COUNT, 3, true);
  pristine.addValidator(descriptionInputElement, isCommentValid, ErrorMessage.INVALID_COMMENT);

  fileInputElement.addEventListener('change', onFileInputChange);
  formElement.addEventListener('submit', onFormSubmit);
};

export { initUploadForm };
