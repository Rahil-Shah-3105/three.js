const logger = console;
import { UIElement } from './libs/ui.js';

function Resizer( editor ) {
logger.debug(`>>> Entering Resizer(editor=${editor})`);

	const signals = editor.signals;

	const dom = document.createElement( 'div' );
	dom.id = 'resizer';
	logger.debug(`Resizer(editor=${editor}): dom → ${dom}`);
	logger.debug(`Resizer(editor=${editor}): dom.id → ${dom.id}`);

	function onPointerDown( event ) {

		logger.debug(`>>> Entering onPointerDown(event=${event})`);
		if ( event.isPrimary === false ) return;

		dom.ownerDocument.addEventListener( 'pointermove', onPointerMove );
		logger.debug(`<<< Exiting onPointerDown(event=${event})`);
		dom.ownerDocument.addEventListener( 'pointerup', onPointerUp );

	}

	function onPointerUp( event ) {
	logger.debug(`>>> Entering onPointerUp(event=${event})`);

		if ( event.isPrimary === false ) return;

		dom.ownerDocument.removeEventListener( 'pointermove', onPointerMove );
		dom.ownerDocument.removeEventListener( 'pointerup', onPointerUp );

	logger.debug(`<<< Exiting onPointerUp(event=${event})`);
	}

	function onPointerMove( event ) {
	logger.debug(`>>> Entering onPointerMove(event=${event})`);

		// PointerEvent's movementX/movementY are 0 in WebKit

		if ( event.isPrimary === false ) return;

		const offsetWidth = document.body.offsetWidth;
		const clientX = event.clientX;

		const cX = clientX < 0 ? 0 : clientX > offsetWidth ? offsetWidth : clientX;

		const x = Math.max( 335, offsetWidth - cX ); // .TabbedPanel min-width: 335px
		logger.debug(`onPointerMove(event=${event}): x → ${x}`);

		dom.style.right = x + 'px';

		document.getElementById( 'sidebar' ).style.width = x + 'px';
		document.getElementById( 'player' ).style.right = x + 'px';
		document.getElementById( 'script' ).style.right = x + 'px';
		document.getElementById( 'viewport' ).style.right = x + 'px';
		document.getElementById( 'animation' ).style.right = x + 'px';
		document.getElementById( 'animation-resizer' ).style.right = x + 'px';

		// Center toolbar in viewport area
		const toolbar = document.getElementById( 'toolbar' );
		logger.debug(`onPointerMove(event=${event}): toolbar → ${toolbar}`);
		const viewportWidth = offsetWidth - x;
		toolbar.style.left = ( viewportWidth / 2 ) + 'px';

		signals.windowResize.dispatch();

	logger.debug(`<<< Exiting onPointerMove(event=${event})`);
	}

	dom.addEventListener( 'pointerdown', onPointerDown );

	logger.debug(`<<< Exiting Resizer(editor=${editor})`);
	return new UIElement( dom );

}

export { Resizer };
