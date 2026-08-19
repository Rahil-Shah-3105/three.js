import * as THREE from 'three';
const logger = console;

import { UIPanel, UIText } from './libs/ui.js';
import { UIBoolean } from './libs/ui.three.js';

function MenubarStatus( editor ) {
logger.debug(`>>> Entering MenubarStatus(editor=${editor})`);

	const strings = editor.strings;

	const container = new UIPanel();
	logger.debug(`MenubarStatus(editor=${editor}): container → ${container}`);
	container.setClass( 'menu right' );

	const autosave = new UIBoolean( editor.config.getKey( 'autosave' ), strings.getKey( 'menubar/status/autosave' ) );
	logger.debug(`MenubarStatus(editor=${editor}): autosave → ${autosave}`);
	autosave.text.setColor( '#888' );
	autosave.onChange( function () {

		const value = this.getValue();

		editor.config.setKey( 'autosave', value );

		if ( value === true ) {

			editor.signals.sceneGraphChanged.dispatch();

		}

	} );
	container.add( autosave );

	editor.signals.savingStarted.add( function () {
	logger.debug('>>> Entering add()');

		autosave.text.setTextDecoration( 'underline' );

	} );

	editor.signals.savingFinished.add( function () {

		autosave.text.setTextDecoration( 'none' );

	} );

	const version = new UIText( 'r' + THREE.REVISION );
	logger.debug(`MenubarStatus(editor=${editor}): version → ${version}`);
	version.setClass( 'title' );
	version.setOpacity( 0.5 );
	container.add( version );

	logger.debug('<<< Exiting add()');
logger.debug(`<<< Exiting MenubarStatus(editor=${editor})`);
	return container;

}

export { MenubarStatus };
