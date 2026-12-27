import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://cra.link/PWA
// serviceWorkerRegistration.unregister();

// Reload once when a new service worker takes over, but only for returning
// visitors (first-time visitors have no controller yet, so no reload)
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  });
}

// A new version has downloaded and is waiting. App.js shows the
// "Update Available" popup; its Update button sends SKIP_WAITING.
function updateReady(worker) {
  if (!worker) return;
  window.waitingServiceWorker = worker;
  window.dispatchEvent(new Event('swUpdateReady'));
}

// Look for a new deploy while the app is open. If one is found,
// onUpdate below runs and the popup appears.
function checkForUpdate() {
  if (!('serviceWorker' in navigator) || window.waitingServiceWorker) return;
  navigator.serviceWorker
    .getRegistration()
    .then((reg) => reg && reg.update())
    .catch(() => {}); // offline, try again next time
}
setInterval(() => {
  if (document.visibilityState === 'visible') checkForUpdate();
}, 5 * 60 * 1000);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    // Coming back to the app
    checkForUpdate();
  } else if (window.waitingServiceWorker) {
    // If the user leaves or closes the app without tapping Update,
    // switch to the new version in the background
    window.waitingServiceWorker.postMessage({ type: 'SKIP_WAITING' });
  }
});

// A version may already be waiting from an earlier visit
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  navigator.serviceWorker
    .getRegistration()
    .then((reg) => reg && updateReady(reg.waiting));
}

// Register the service worker so PWA install prompt works
serviceWorkerRegistration.register({
  onSuccess: (reg) => console.log('[SW] installed & ready', reg),
  onUpdate: (reg) => {
    console.log('[SW] update available', reg);
    updateReady(reg.waiting);
  },
});