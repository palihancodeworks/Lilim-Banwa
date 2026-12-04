// tells profile1.html how tall this page is
function sendHeight() { parent.postMessage({ tabHeight: document.body.offsetHeight }, '*'); }
window.addEventListener('load', sendHeight);
new ResizeObserver(sendHeight).observe(document.body);