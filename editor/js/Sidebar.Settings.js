const logger = console;
import { UIPanel, UIRow, UISelect, UISpan, UIText } from './libs/ui.js';

import { SidebarSettingsShortcuts } from './Sidebar.Settings.Shortcuts.js';
import { SidebarSettingsHistory } from './Sidebar.Settings.History.js';

function SidebarSettings( editor ) {
logger.debug(`>>> Entering SidebarSettings(editor=${editor})`);

	const config = editor.config;
	logger.debug(`SidebarSettings(editor=${editor}): config → ${config}`);
	const strings = editor.strings;

	const container = new UISpan();
	logger.debug(`SidebarSettings(editor=${editor}): container → ${container}`);

	const settings = new UIPanel();
	logger.debug(`SidebarSettings(editor=${editor}): settings → ${settings}`);
	settings.setBorderTop( '0' );
	settings.setPaddingTop( '20px' );
	container.add( settings );

	// language

	const options = Object.fromEntries( [ 'en', 'fr', 'zh', 'ja', 'ko', 'fa' ].map( locale => {

		return [ locale, new Intl.DisplayNames( locale, { type: 'language' } ).of( locale ) ];

	} ) );

	const languageRow = new UIRow();
	logger.debug(`SidebarSettings(editor=${editor}): languageRow → ${languageRow}`);
	const language = new UISelect().setWidth( '150px' );
	logger.debug(`SidebarSettings(editor=${editor}): language → ${language}`);
	language.setOptions( options );

	if ( config.getKey( 'language' ) !== undefined ) {

		language.setValue( config.getKey( 'language' ) );

	}

	language.onChange( function () {

		const value = this.getValue();

		editor.config.setKey( 'language', value );

	} );

	languageRow.add( new UIText( strings.getKey( 'sidebar/settings/language' ) ).setClass( 'Label' ) );
	languageRow.add( language );

	settings.add( languageRow );

	//

	container.add( new SidebarSettingsShortcuts( editor ) );
	container.add( new SidebarSettingsHistory( editor ) );

	logger.debug(`<<< Exiting SidebarSettings(editor=${editor})`);
	return container;

}

export { SidebarSettings };
