const logger = console;
import { UIPanel, UIRow } from './libs/ui.js';

function MenubarHelp( editor ) {
logger.debug(`>>> Entering MenubarHelp(editor=${editor})`);

	const strings = editor.strings;

	const container = new UIPanel();
	logger.debug(`MenubarHelp(editor=${editor}): container → ${container}`);
	container.setClass( 'menu' );

	const title = new UIPanel();
	logger.debug(`MenubarHelp(editor=${editor}): title → ${title}`);
	title.setClass( 'title' );
	title.setTextContent( strings.getKey( 'menubar/help' ) );
	container.add( title );

	const options = new UIPanel();
	logger.debug(`MenubarHelp(editor=${editor}): options → ${options}`);
	options.setClass( 'options' );
	container.add( options );

	// Source code

	let option = new UIRow();
	option.setClass( 'option' );
	option.setTextContent( strings.getKey( 'menubar/help/source_code' ) );
	option.onClick( function () {
	logger.debug('>>> Entering onClick()');

		window.open( 'https://github.com/mrdoob/three.js/tree/master/editor', '_blank' );

	} );
	options.add( option );

	/*
	// Icon

	let option = new UIRow();
	logger.debug(`MenubarHelp(editor=${editor}): option → ${option}`);
	option.setClass( 'option' );
	option.setTextContent( strings.getKey( 'menubar/help/icons' ) );
	option.onClick( function () {

		window.open( 'https://www.flaticon.com/packs/interface-44', '_blank' );

	} );
	options.add( option );
	*/

	// About

	option = new UIRow();
	option.setClass( 'option' );
	option.setTextContent( strings.getKey( 'menubar/help/about' ) );
	option.onClick( function () {

		window.open( 'https://threejs.org', '_blank' );

	} );
	options.add( option );

	// Manual

	option = new UIRow();
	option.setClass( 'option' );
	option.setTextContent( strings.getKey( 'menubar/help/manual' ) );
	option.onClick( function () {

		window.open( 'https://github.com/mrdoob/three.js/wiki/Editor-Manual', '_blank' );

	} );
	options.add( option );

	logger.debug('<<< Exiting onClick()');
logger.debug(`<<< Exiting MenubarHelp(editor=${editor})`);
	return container;

}

export { MenubarHelp };
