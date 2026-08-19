const logger = console;

import { UIButton, UIPanel, UIBreak, UIText } from './libs/ui.js';
import { UIBoolean, UIOutliner } from './libs/ui.three.js';

function SidebarSettingsHistory( editor ) {
logger.debug(`>>> Entering SidebarSettingsHistory(editor=${editor})`);

	const strings = editor.strings;
	const signals = editor.signals;
	const config = editor.config;
	logger.debug(`SidebarSettingsHistory(editor=${editor}): config → ${config}`);
	const history = editor.history;

	const container = new UIPanel();
	logger.debug(`SidebarSettingsHistory(editor=${editor}): container → ${container}`);

	container.add( new UIText( strings.getKey( 'sidebar/history' ).toUpperCase() ) );

	//

	const persistent = new UIBoolean( config.getKey( 'settings/history' ), strings.getKey( 'sidebar/history/persistent' ) );
	logger.debug(`SidebarSettingsHistory(editor=${editor}): persistent → ${persistent}`);
	persistent.setPosition( 'absolute' ).setRight( '8px' );
	persistent.onChange( function () {

		const value = this.getValue();

		config.setKey( 'settings/history', value );

		if ( value ) {

			alert( strings.getKey( 'prompt/history/preserve' ) );

			const lastUndoCmd = history.undos[ history.undos.length - 1 ];
			const lastUndoId = ( lastUndoCmd !== undefined ) ? lastUndoCmd.id : 0;
			editor.history.enableSerialization( lastUndoId );

		} else {

			signals.historyChanged.dispatch();

		}

	} );
	container.add( persistent );

	container.add( new UIBreak(), new UIBreak() );

	let ignoreObjectSelectedSignal = false;

	const outliner = new UIOutliner( editor );
	logger.debug(`SidebarSettingsHistory(editor=${editor}): outliner → ${outliner}`);
	outliner.onChange( function () {

		ignoreObjectSelectedSignal = true;

		editor.history.goToState( parseInt( outliner.getValue() ) );

		ignoreObjectSelectedSignal = false;

	} );
	container.add( outliner );

	container.add( new UIBreak() );

	// Clear History

	const option = new UIButton( strings.getKey( 'sidebar/history/clear' ) );
	logger.debug(`SidebarSettingsHistory(editor=${editor}): option → ${option}`);
	option.onClick( function () {
	logger.debug('>>> Entering onClick()');

		if ( confirm( strings.getKey( 'prompt/history/clear' ) ) ) {

			editor.history.clear();

		}

	logger.debug('<<< Exiting onClick()');
	} );
	container.add( option );

	//

	const refreshUI = function () {
	logger.debug('>>> Entering refreshUI()');

		const options = [];
		logger.debug(`<<< Exiting SidebarSettingsHistory(editor=${editor})`);

		function buildOption( object ) {
		logger.debug(`>>> Entering buildOption(object=${object})`);

			const option = document.createElement( 'div' );
			logger.debug(`buildOption(object=${object}): option → ${option}`);
			option.value = object.id;

			logger.debug(`buildOption(object=${object}): option.value → ${option.value}`);
			logger.debug(`<<< Exiting buildOption(object=${object})`);
		logger.debug(`refreshUI(): option.value → ${option.value}`);
			return option;

		}

		( function addObjects( objects ) {
		logger.debug(`>>> Entering addObjects(i=${i})`);

			for ( let i = 0, l = objects.length; i < l; i ++ ) {

				const object = objects[ i ];

				const option = buildOption( object );
				option.innerHTML = '&nbsp;' + object.name;

				logger.debug(`addObjects(i=${i}): option.innerHTML → ${option.innerHTML}`);
				options.push( option );
				logger.debug(`refreshUI(): option.innerHTML → ${option.innerHTML}`);

			}

		logger.debug(`<<< Exiting addObjects(i=${i})`);
		} )( history.undos );


		( function addObjects( objects ) {

			for ( let i = objects.length - 1; i >= 0; i -- ) {

				const object = objects[ i ];

				const option = buildOption( object );
				logger.debug(`addObjects(i=${i}): option → ${option}`);
				option.innerHTML = '&nbsp;' + object.name;
				option.style.opacity = 0.3;

				options.push( option );

			}

		} )( history.redos );

		outliner.setOptions( options );

	};

	refreshUI();

	// events

	signals.editorCleared.add( refreshUI );

	signals.historyChanged.add( refreshUI );
	signals.historyChanged.add( function ( cmd ) {

		if ( ignoreObjectSelectedSignal === true ) return;

		outliner.setValue( cmd !== undefined ? cmd.id : null );

	} );


	return container;

}

export { SidebarSettingsHistory };
