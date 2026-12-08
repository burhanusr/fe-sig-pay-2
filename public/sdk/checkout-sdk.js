/**
 * PayGateway Lightweight Vanilla JS SDK (`checkout-sdk.js`)
 * Plug-and-play modal iframe integration for any client web application.
 *
 * Usage:
 *   PayGateway.open(checkoutUrl, {
 *     onSuccess: (tx) => console.log('Paid!', tx),
 *     onFailed:  (tx) => console.log('Failed/Expired', tx),
 *     onClose:   ()   => console.log('Modal closed')
 *   });
 */
(function (window) {
  'use strict';

  var activeOverlay = null;
  var activeMessageHandler = null;

  function closeModal(callback) {
    if (activeMessageHandler) {
      window.removeEventListener('message', activeMessageHandler);
      activeMessageHandler = null;
    }
    if (activeOverlay && activeOverlay.parentNode) {
      activeOverlay.parentNode.removeChild(activeOverlay);
      activeOverlay = null;
    }
    if (typeof callback === 'function') {
      callback();
    }
  }

  function openCheckoutModal(checkoutUrl, options) {
    options = options || {};
    closeModal();

    // 1. Create backdrop overlay
    var overlay = document.createElement('div');
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:999999',
      'background:rgba(2, 6, 23, 0.82)',
      'backdrop-filter:blur(4px)',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'padding:16px'
    ].join(';');

    // 2. Create modal container
    var modal = document.createElement('div');
    modal.style.cssText = [
      'position:relative',
      'width:100%',
      'max-width:460px',
      'height:680px',
      'max-height:92vh',
      'background:#0f172a',
      'border:1px solid #1e293b',
      'border-radius:16px',
      'overflow:hidden',
      'box-shadow:0 25px 50px -12px rgba(0,0,0,0.75)'
    ].join(';');

    // 3. Close button
    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.title = 'Tutup Pembayaran';
    closeBtn.style.cssText = [
      'position:absolute',
      'top:10px',
      'right:12px',
      'z-index:10',
      'width:30px',
      'height:30px',
      'border-radius:50%',
      'border:none',
      'background:rgba(15,23,42,0.7)',
      'color:#f8fafc',
      'font-size:20px',
      'line-height:1',
      'cursor:pointer'
    ].join(';');

    closeBtn.onclick = function () {
      closeModal(options.onClose);
    };

    // 4. Checkout Iframe
    var iframe = document.createElement('iframe');
    iframe.src = checkoutUrl;
    iframe.allow = 'clipboard-write';
    iframe.style.cssText = 'width:100%;height:100%;border:0;display:block;';

    modal.appendChild(closeBtn);
    modal.appendChild(iframe);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    activeOverlay = overlay;

    // 5. Listen for postMessage events from Angular Hosted Checkout
    activeMessageHandler = function (event) {
      if (!event.data || event.data.type !== 'PAYMENT_GATEWAY_EVENT') {
        return;
      }

      var txData = event.data.payload || {};
      if (txData.status === 'PAID') {
        if (typeof options.onSuccess === 'function') {
          options.onSuccess(txData);
        }
        setTimeout(function () {
          closeModal(options.onClose);
        }, 1800);
      } else if (txData.status === 'FAILED' || txData.status === 'EXPIRED') {
        if (typeof options.onFailed === 'function') {
          options.onFailed(txData);
        }
      }
    };

    window.addEventListener('message', activeMessageHandler);
  }

  window.PayGateway = {
    open: openCheckoutModal,
    close: closeModal
  };
})(window);

