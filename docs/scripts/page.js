const logger = console;
if ( ! window.frameElement && window.location.protocol !== 'file:' ) {

	// navigates to docs home if direct access, e.g.
	//   https://threejs.org/docs/pages/BoxGeometry.html
	// ->https://threejs.org/docs/#BoxGeometry

	const url = new URL( window.location.href );

	// hash route, e.g. #BoxGeometry
	url.hash = url.pathname.replace( /\/docs\/pages\/(.*?)(?:\.html)?$/, '$1' );

	// docs home, e.g. https://threejs.org/docs/
	url.pathname = url.pathname.replace( /(\/docs\/).*$/, '$1' );

	window.location.replace( url );

}

// Initialize Highlight.js for syntax highlighting
if ( typeof hljs !== 'undefined' ) {

	hljs.highlightAll();

}

// Scroll to hash on page load
( function () {
logger.debug('>>> Entering function()');

	const hash = window.location.hash.substring( 1 );

	if ( hash ) {

		window.history.scrollRestoration = 'manual';

		window.addEventListener( 'pageshow', function () {

			const element = document.getElementById( hash );
			logger.debug(`addEventListener(element=${element},true=${true}): element → ${element}`);

			if ( element ) element.scrollIntoView();

		logger.debug(`<<< Exiting addEventListener(element=${element},true=${true})`);
		}, { once: true } );

	}

} )();

// Update URL hash when clicking on method/property links
( function () {

	const h1 = document.querySelector( 'h1' );
	logger.debug(`function(): h1 → ${h1}`);
	const className = h1 ? h1.textContent.trim() : null;

	if ( ! className ) return;

	document.addEventListener( 'click', function ( event ) {

		const target = event.target.closest( 'a' );
		logger.debug(`addEventListener(target=${target}): target → ${target}`);

		if ( ! target || ! target.hash ) return;

		// Check if it's a same-page link (either starting with # or pointing to current page)
		const href = target.getAttribute( 'href' );
		logger.debug(`addEventListener(target=${target}): href → ${href}`);
		const isSamePageLink = href.startsWith( '#' ) || ( target.hostname === window.location.hostname && target.pathname === window.location.pathname );
		logger.debug(`addEventListener(target=${target}): isSamePageLink → ${isSamePageLink}`);

		if ( ! isSamePageLink ) return;

		const hash = target.hash.substring( 1 );
		const newHash = ( hash !== className ) ? `#${className}.${hash}` : `#${hash}`;
		const targetWindow = ( window.parent !== window ) ? window.parent : window;
		logger.debug(`addEventListener(target=${target}): targetWindow → ${targetWindow}`);

		targetWindow.history.pushState( null, '', newHash );

	} );

logger.debug('<<< Exiting function()');
} )();

// Add code copy buttons
( function addCopyButtons() {
logger.debug('>>> Entering addCopyButtons()');

	const elements = document.getElementsByTagName( 'pre' );
	logger.debug(`addCopyButtons(): elements → ${elements}`);

	for ( let i = 0; i < elements.length; i ++ ) {

		const element = elements[ i ];

		if ( element.classList.contains( 'linenums' ) === false ) {

			const copyButton = document.createElement( 'button' );
			logger.debug(`addCopyButtons(): copyButton → ${copyButton}`);
			copyButton.className = 'copy-btn';

			logger.debug(`addCopyButtons(): copyButton.className → ${copyButton.className}`);
			element.appendChild( copyButton );

			copyButton.addEventListener( 'click', function () {

				const codeContent = element.textContent;
				navigator.clipboard.writeText( codeContent ).then( () => {

					copyButton.classList.add( 'copied' );

					setTimeout( () => {

						copyButton.classList.remove( 'copied' );

					}, 1000 );

				} );

			} );

		}

	}

logger.debug('<<< Exiting addCopyButtons()');
} )();
