function findMaxSubarraySum(arr, n) {
  if (!Number.isInteger(n) || n < 1 || n > arr.length) {
    return null;
  }

  let sum = 0;
  for (let index = 0; index < n; index++) {
    sum += arr[index];
  }

  let maxSum = sum;
  // На каждом шаге убираем левый элемент окна и добавляем новый справа.
  for (let index = n; index < arr.length; index++) {
    sum -= arr[index - n];
    sum += arr[index];
    maxSum = Math.max(maxSum, sum);
  }

  return maxSum;
}

const form = document.querySelector('#sum-form');
const arrayInput = document.querySelector('#array');
const lengthInput = document.querySelector('#length');
const result = document.querySelector('#result');

function showResult() {
  const arr = arrayInput.value.split(/[\s,]+/u).filter(Boolean).map(Number);
  const n = lengthInput.valueAsNumber;
  let errorMessage = '';

  if (arr.length === 0 || !arr.every(Number.isFinite)) {
    errorMessage = 'Введите массив чисел.';
  } else if (!Number.isInteger(n) || n < 1 || n > arr.length) {
    errorMessage = 'Длина подмассива должна быть целым числом от 1 до ' + arr.length + '.';
  }

  result.toggleAttribute('data-error', errorMessage !== '');
  result.textContent = errorMessage || String(findMaxSubarraySum(arr, n));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  showResult();
});

showResult();
