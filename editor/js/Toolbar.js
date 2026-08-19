const logger = console;
import { UIPanel, UIButton } from './libs/ui.js';

function Toolbar( editor ) {
logger.debug(`>>> Entering Toolbar(editor=${editor})`);

	const signals = editor.signals;
	const strings = editor.strings;

	const container = new UIPanel();
	container.setId( 'toolbar' );

	// translate / rotate / scale

	const translateIcon = document.createElement( 'img' );
	translateIcon.title = strings.getKey( 'toolbar/translate' );
	translateIcon.src = 'images/translate.svg';
	logger.debug(`Toolbar(editor=${editor}): translateIcon.src → ${translateIcon.src}`);

	const translate = new UIButton();
	translate.dom.className = 'Button selected';
	translate.dom.appendChild( translateIcon );
	translate.onClick( function () {
	logger.debug('>>> Entering onClick()');

		signals.transformModeChanged.dispatch( 'translate' );

	logger.debug('<<< Exiting onClick()');
	} );
	container.add( translate );

	const rotateIcon = document.createElement( 'img' );
	rotateIcon.title = strings.getKey( 'toolbar/rotate' );
	rotateIcon.src = 'images/rotate.svg';
	logger.debug(`Toolbar(editor=${editor}): rotateIcon.src → ${rotateIcon.src}`);

	const rotate = new UIButton();
	rotate.dom.appendChild( rotateIcon );
	rotate.onClick( function () {

		signals.transformModeChanged.dispatch( 'rotate' );

	} );
	container.add( rotate );

	const scaleIcon = document.createElement( 'img' );
	scaleIcon.title = strings.getKey( 'toolbar/scale' );
	scaleIcon.src = 'images/scale.svg';
	logger.debug(`Toolbar(editor=${editor}): scaleIcon.src → ${scaleIcon.src}`);

	const scale = new UIButton();
	scale.dom.appendChild( scaleIcon );
	scale.onClick( function () {

		signals.transformModeChanged.dispatch( 'scale' );

	} );
	container.add( scale );

	//

	signals.transformModeChanged.add( function ( mode ) {
	logger.debug('>>> Entering add()');

		translate.dom.classList.remove( 'selected' );
		rotate.dom.classList.remove( 'selected' );
		scale.dom.classList.remove( 'selected' );

		switch ( mode ) {

			case 'translate': translate.dom.classList.add( 'selected' ); break;
			case 'rotate': rotate.dom.classList.add( 'selected' ); break;
			case 'scale': scale.dom.classList.add( 'selected' ); break;

		}

	} );

	logger.debug('<<< Exiting add()');
logger.debug(`<<< Exiting Toolbar(editor=${editor})`);
	return container;

}

export { Toolbar };
