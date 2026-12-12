// Сегментатор сохраняет целыми составные символы, например буквы с ударением.
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

function reverseWords(str) {
  return str.replace(/\S+/gu, word => {
    const characters = Array.from(graphemes.segment(word), part => part.segment);
    return characters.reverse().join('');
  });
}

const form = document.querySelector('#reverse-form');
const source = document.querySelector('#source');
const result = document.querySelector('#result');

function showResult() {
  result.textContent = reverseWords(source.value);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  showResult();
});

showResult();
