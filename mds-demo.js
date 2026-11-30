(() => {
  'use strict';
  const mdsRoot = document.getElementById('mds-demo');
  if (!mdsRoot || mdsRoot.dataset.mdsInitialized) return;
  mdsRoot.dataset.mdsInitialized = 'true';

  const mdsTabList = mdsRoot.querySelector('#mds-tabs');
  const mdsTabs = Array.from(mdsRoot.querySelectorAll('.mds-tab'));
  const mdsPanels = Array.from(mdsRoot.querySelectorAll('.mds-panel'));
  const mdsSelectTab = (mdsTab, mdsFocus = false) => {
    mdsTabs.forEach((mdsItem) => {
      const mdsSelected = mdsItem === mdsTab;
      mdsItem.setAttribute('aria-selected', String(mdsSelected));
      mdsItem.tabIndex = mdsSelected ? 0 : -1;
    });
    mdsPanels.forEach((mdsPanel) => {
      mdsPanel.hidden = mdsPanel.id !== mdsTab.dataset.mdsPanel;
    });
    if (mdsFocus) mdsTab.focus();
  };
  mdsTabList.setAttribute('role', 'tablist');
  mdsTabs.forEach((mdsTab, mdsIndex) => {
    const mdsPanel = mdsRoot.querySelector(`#${mdsTab.dataset.mdsPanel}`);
    mdsTab.setAttribute('role', 'tab');
    mdsTab.setAttribute('aria-controls', mdsPanel.id);
    mdsPanel.setAttribute('role', 'tabpanel');
    mdsPanel.setAttribute('aria-labelledby', mdsTab.id);
    mdsPanel.tabIndex = 0;
    mdsTab.addEventListener('click', () => mdsSelectTab(mdsTab));
    mdsTab.addEventListener('keydown', (mdsEvent) => {
      let mdsNext = mdsIndex;
      if (mdsEvent.key === 'ArrowRight') mdsNext = (mdsIndex + 1) % mdsTabs.length;
      else if (mdsEvent.key === 'ArrowLeft') mdsNext = (mdsIndex + mdsTabs.length - 1) % mdsTabs.length;
      else if (mdsEvent.key === 'Home') mdsNext = 0;
      else if (mdsEvent.key === 'End') mdsNext = mdsTabs.length - 1;
      else return;
      mdsEvent.preventDefault();
      mdsSelectTab(mdsTabs[mdsNext], true);
    });
  });
  mdsSelectTab(mdsTabs[0]);
  mdsTabList.hidden = false;

  const mdsServiceCount = mdsRoot.querySelector('#mds-service-count');
  const mdsPrices = [245000, 125000, 85000];
  const mdsMoney = new Intl.NumberFormat('es-MX', {
    style: 'currency', currency: 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 2
  });
  const mdsFormat = (mdsCents) => mdsMoney.format(mdsCents / 100);
  const mdsUpdateQuote = (mdsAnnounce = true) => {
    const mdsCount = Number(mdsServiceCount.value);
    if (![1, 2, 3].includes(mdsCount)) return;
    const mdsSubtotal = mdsPrices.slice(0, mdsCount).reduce((mdsSum, mdsPrice) => mdsSum + mdsPrice, 0);
    const mdsTax = Math.round(mdsSubtotal * 16 / 100);
    const mdsTotal = mdsSubtotal + mdsTax;
    mdsRoot.querySelectorAll('[data-mds-service]').forEach((mdsRow) => {
      mdsRow.hidden = Number(mdsRow.dataset.mdsService) > mdsCount;
    });
    mdsRoot.querySelector('#mds-subtotal').textContent = mdsFormat(mdsSubtotal);
    mdsRoot.querySelector('#mds-tax').textContent = mdsFormat(mdsTax);
    mdsRoot.querySelector('#mds-total').textContent = mdsFormat(mdsTotal);
    mdsRoot.querySelectorAll('[data-mds-amount="total"]').forEach((mdsValue) => {
      mdsValue.textContent = mdsFormat(mdsTotal);
    });
    mdsRoot.querySelectorAll('[data-mds-amount="balance"]').forEach((mdsValue) => {
      mdsValue.textContent = mdsFormat(mdsTotal - 200000);
    });
    if (mdsAnnounce) mdsRoot.querySelector('#mds-quote-announcement').textContent = `${mdsCount} ${mdsCount === 1 ? 'servicio incluido' : 'servicios incluidos'}. Subtotal ${mdsFormat(mdsSubtotal)}, IVA ${mdsFormat(mdsTax)}, total ${mdsFormat(mdsTotal)} pesos mexicanos.`;
  };
  mdsServiceCount.addEventListener('change', () => mdsUpdateQuote());
  mdsUpdateQuote(false);
  mdsRoot.querySelector('#mds-service-control').hidden = false;

  const mdsStageControls = mdsRoot.querySelector('#mds-flow-controls');
  const mdsStageButtons = Array.from(mdsRoot.querySelectorAll('[data-mds-stage]'));
  const mdsStages = Array.from(mdsRoot.querySelectorAll('.mds-stage'));
  const mdsSelectStage = (mdsButton, mdsAnnounce = true) => {
    mdsStageButtons.forEach((mdsItem) => mdsItem.setAttribute('aria-pressed', String(mdsItem === mdsButton)));
    mdsStages.forEach((mdsStage) => {
      mdsStage.hidden = mdsStage.id !== mdsButton.dataset.mdsStage;
      if (!mdsStage.hidden && mdsAnnounce) {
        mdsRoot.querySelector('#mds-flow-announcement').textContent = mdsStage.dataset.mdsAnnouncement;
      }
    });
  };
  mdsStageButtons.forEach((mdsButton) => mdsButton.addEventListener('click', () => mdsSelectStage(mdsButton)));
  mdsSelectStage(mdsStageButtons[0], false);
  mdsStageControls.hidden = false;
  mdsRoot.classList.add('mds-is-ready');
})();
