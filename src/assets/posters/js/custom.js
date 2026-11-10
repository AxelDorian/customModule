(() => {
  const viewId = new URLSearchParams(window.location.search).get('vid') || '';
  if (!viewId.endsWith(':posters_nde')) {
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
          '[posters custom.js] Cannot reorder the home page showcase because it and the landing page have different parents.'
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

  if (!placeShowcaseBeforeLandingPage()) {
    const observer = new MutationObserver(() => {
      if (placeShowcaseBeforeLandingPage()) {
        observer.disconnect();
      }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

})();
