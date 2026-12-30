const button = document.getElementById('copy'), said = document.getElementById('said');
button.onclick = () => navigator.clipboard.writeText(button.dataset.text)
  .then(() => { said.textContent = 'Copied. Paste it into your AI.'; }, () => { said.textContent = 'Your browser did not allow copying. Try again.'; });
