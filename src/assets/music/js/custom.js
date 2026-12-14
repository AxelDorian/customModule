// Temporarily disabled for testing: moving the showcase above the landing page.
/*
(() => {
  const viewId = new URLSearchParams(window.location.search).get('vid') || '';
  if (!viewId.endsWith(':helveticat_nde')) {
    return;
  }

  const showcaseSelector = 'nde-home-page-showcase';
  const landingPageSelector = 'nde-landing-page';
  let warnedAboutDifferentParents = false;

  const placeShowcaseBeforeLandingPage = () => {
    const showcase = document.querySelector(showcaseSelector);
    const landingPage = document.querySelector(landingPageSelector);

    if (!showcase || !landingPage || !landingPage.parentElement) {
      return false;
    }

    if (showcase.parentElement !== landingPage.parentElement) {
      if (!warnedAboutDifferentParents) {
        console.warn(
          '[helveticat custom.js] Cannot reorder the home page showcase because it and the landing page have different parents.'
        );
        warnedAboutDifferentParents = true;
      }
      return false;
    }

    if ((landingPage.compareDocumentPosition(showcase) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0) {
      landingPage.parentElement.insertBefore(showcase, landingPage);
    }

    return true;
  };

  placeShowcaseBeforeLandingPage();

  const observer = new MutationObserver(() => {
    placeShowcaseBeforeLandingPage();
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
*/
