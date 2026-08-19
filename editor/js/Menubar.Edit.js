const logger = console;
import { Box3, Vector3 } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

import { UIPanel, UIRow, UIHorizontalRule, UIText } from './libs/ui.js';

import { AddObjectCommand } from './commands/AddObjectCommand.js';
import { MultiCmdsCommand } from './commands/MultiCmdsCommand.js';
import { RemoveObjectCommand } from './commands/RemoveObjectCommand.js';
import { SetPositionCommand } from './commands/SetPositionCommand.js';

function MenubarEdit( editor ) {
logger.debug(`>>> Entering MenubarEdit(editor=${editor})`);

	const strings = editor.strings;

	const container = new UIPanel();
	logger.debug(`MenubarEdit(editor=${editor}): container → ${container}`);
	container.setClass( 'menu' );

	const title = new UIPanel();
	logger.debug(`MenubarEdit(editor=${editor}): title → ${title}`);
	title.setClass( 'title' );
	title.setTextContent( strings.getKey( 'menubar/edit' ) );
	container.add( title );

	const options = new UIPanel();
	logger.debug(`MenubarEdit(editor=${editor}): options → ${options}`);
	options.setClass( 'options' );
	container.add( options );

	// Undo

	const undo = new UIRow();
	logger.debug(`MenubarEdit(editor=${editor}): undo → ${undo}`);
	undo.setClass( 'option' );
	undo.setTextContent( strings.getKey( 'menubar/edit/undo' ) );
	undo.add( new UIText( 'CTRL+Z' ).setClass( 'key' ) );
	undo.onClick( function () {
	logger.debug('>>> Entering onClick()');

		editor.undo();

	} );
	options.add( undo );

	// Redo

	const redo = new UIRow();
	logger.debug(`MenubarEdit(editor=${editor}): redo → ${redo}`);
	redo.setClass( 'option' );
	redo.setTextContent( strings.getKey( 'menubar/edit/redo' ) );
	redo.add( new UIText( 'CTRL+SHIFT+Z' ).setClass( 'key' ) );
	redo.onClick( function () {

		editor.redo();

	} );
	options.add( redo );
	logger.debug(`<<< Exiting MenubarEdit(editor=${editor})`);

	function onHistoryChanged() {
	logger.debug('>>> Entering onHistoryChanged()');

		const history = editor.history;

		undo.setClass( 'option' );
		redo.setClass( 'option' );

		if ( history.undos.length == 0 ) {

			undo.setClass( 'inactive' );

		}

		if ( history.redos.length == 0 ) {

			redo.setClass( 'inactive' );

		}

	logger.debug('<<< Exiting onHistoryChanged()');
	}

	editor.signals.historyChanged.add( onHistoryChanged );
	onHistoryChanged();

	// ---

	options.add( new UIHorizontalRule() );

	// Center

	let option = new UIRow();
	option.setClass( 'option' );
	option.setTextContent( strings.getKey( 'menubar/edit/center' ) );
	option.onClick( function () {

		const object = editor.selected;

		if ( object === null || object.parent === null ) return; // avoid centering the camera or scene

		const aabb = new Box3().setFromObject( object );
		logger.debug(`onClick(object=${object}): aabb → ${aabb}`);
		const center = aabb.getCenter( new Vector3() );
		logger.debug(`onClick(object=${object}): center → ${center}`);
		const newPosition = new Vector3();
		logger.debug(`onClick(object=${object}): newPosition → ${newPosition}`);

		newPosition.x = object.position.x - center.x;
		logger.debug(`onClick(object=${object}): newPosition.x → ${newPosition.x}`);
		newPosition.y = object.position.y - center.y;
		logger.debug(`onClick(object=${object}): newPosition.y → ${newPosition.y}`);
		newPosition.z = object.position.z - center.z;
		logger.debug(`onClick(object=${object}): newPosition.z → ${newPosition.z}`);

		editor.execute( new SetPositionCommand( editor, object, newPosition ) );

	} );
	options.add( option );

	// Clone

	option = new UIRow();
	option.setClass( 'option' );
	option.setTextContent( strings.getKey( 'menubar/edit/clone' ) );
	option.onClick( function () {

		let object = editor.selected;

		if ( object === null || object.parent === null ) return; // avoid cloning the camera or scene

		object = clone( object );

		editor.execute( new AddObjectCommand( editor, object ) );

	} );
	options.add( option );

	// Delete

	option = new UIRow();
	option.setClass( 'option' );
	option.setTextContent( strings.getKey( 'menubar/edit/delete' ) );
	option.add( new UIText( 'DEL' ).setClass( 'key' ) );
	option.onClick( function () {

		const object = editor.selected;
		logger.debug(`onClick(object=${object}): object → ${object}`);

		if ( object === null || object.parent === null ) return;

		if ( object.isSpotLight || object.isDirectionalLight ) {

			editor.execute( new MultiCmdsCommand( editor, [
				new RemoveObjectCommand( editor, object ),
				new RemoveObjectCommand( editor, object.target )
			] ) );

		} else {

			editor.execute( new RemoveObjectCommand( editor, object ) );

		}

	} );
	options.add( option );

	logger.debug('<<< Exiting onClick()');
	return container;

}

export { MenubarEdit };
