const serviceSection = document.querySelector('[data-services]');

if (serviceSection) {
  const tabs = Array.from(serviceSection.querySelectorAll('.show-tabs a'));
  const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
  const tabList = serviceSection.querySelector('.show-tabs');

  function selectService(activeIndex) {
    tabs.forEach((tab, index) => {
      const active = index === activeIndex;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
  }

  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'Виды услуг');

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);

    tab.addEventListener('click', (event) => {
      event.preventDefault();
      selectService(index);
    });

    tab.addEventListener('keydown', (event) => {
      const lastIndex = tabs.length - 1;
      let targetIndex;
      switch (event.key) {
        case 'ArrowLeft': targetIndex = index === 0 ? lastIndex : index - 1; break;
        case 'ArrowRight': targetIndex = index === lastIndex ? 0 : index + 1; break;
        case 'Home': targetIndex = 0; break;
        case 'End': targetIndex = lastIndex; break;
        case ' ':
          event.preventDefault();
          selectService(index);
          return;
        default: return;
      }
      event.preventDefault();
      selectService(targetIndex);
      tabs[targetIndex].focus();
    });
  });

  const linkedIndex = tabs.findIndex((tab) => tab.hash === location.hash);
  selectService(Math.max(0, linkedIndex));
}
