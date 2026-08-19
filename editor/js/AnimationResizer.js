const logger = console;
import { UIElement } from './libs/ui.js';

function AnimationResizer( editor ) {
logger.debug(`>>> Entering AnimationResizer(editor=${editor})`);

	const signals = editor.signals;

	const dom = document.createElement( 'div' );
	logger.debug(`AnimationResizer(editor=${editor}): dom → ${dom}`);
	dom.id = 'animation-resizer';

	logger.debug(`AnimationResizer(editor=${editor}): dom.id → ${dom.id}`);
	let panelHeight = 36;
	let startY = 0;
	let startHeight = 0;
	logger.debug(`<<< Exiting AnimationResizer(editor=${editor})`);

	function onPointerDown( event ) {
	logger.debug(`>>> Entering onPointerDown(event=${event})`);

		if ( event.isPrimary === false ) return;

		startY = event.clientY;
		startHeight = panelHeight;

		dom.ownerDocument.addEventListener( 'pointermove', onPointerMove );
		dom.ownerDocument.addEventListener( 'pointerup', onPointerUp );

	logger.debug(`<<< Exiting onPointerDown(event=${event})`);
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

		if ( event.isPrimary === false ) return;

		const deltaY = startY - event.clientY;
		const newHeight = startHeight + deltaY;
		const maxHeight = window.innerHeight / 2;

		// Clamp between 36px (top bar only) and half the window height
		panelHeight = Math.max( 36, Math.min( maxHeight, newHeight ) );

		signals.animationPanelResized.dispatch( panelHeight );

	logger.debug(`<<< Exiting onPointerMove(event=${event})`);
	}

	dom.addEventListener( 'pointerdown', onPointerDown );

	// Show/hide based on animation panel visibility
	signals.animationPanelChanged.add( function ( height ) {
	logger.debug(`>>> Entering add(height=${height})`);

		if ( height === false ) {

			dom.style.display = 'none';

		} else {

			dom.style.display = 'block';
			dom.style.bottom = height + 'px';
			panelHeight = height;

		}

	} );

	logger.debug(`<<< Exiting add(height=${height})`);
	return new UIElement( dom );

}

export { AnimationResizer };
