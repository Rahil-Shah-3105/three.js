const logger = console;
import { UITabbedPanel, UISpan } from './libs/ui.js';

import { SidebarScene } from './Sidebar.Scene.js';
import { SidebarProperties } from './Sidebar.Properties.js';
import { SidebarProject } from './Sidebar.Project.js';
import { SidebarSettings } from './Sidebar.Settings.js';

function Sidebar( editor ) {
logger.debug(`>>> Entering Sidebar(editor=${editor})`);

	const strings = editor.strings;

	const container = new UITabbedPanel();
	logger.debug(`Sidebar(editor=${editor}): container → ${container}`);
	container.setId( 'sidebar' );

	const sidebarProperties = new SidebarProperties( editor );

	const scene = new UISpan().add(
		new SidebarScene( editor ),
		sidebarProperties
	);
	const project = new SidebarProject( editor );
	logger.debug(`Sidebar(editor=${editor}): sidebarProperties → ${sidebarProperties}`);
	logger.debug(`Sidebar(editor=${editor}): scene → ${scene}`);
	logger.debug(`Sidebar(editor=${editor}): project → ${project}`);
	const settings = new SidebarSettings( editor );

	container.addTab( 'scene', strings.getKey( 'sidebar/scene' ), scene );
	logger.debug(`Sidebar(editor=${editor}): settings → ${settings}`);
	container.addTab( 'project', strings.getKey( 'sidebar/project' ), project );
	container.addTab( 'settings', strings.getKey( 'sidebar/settings' ), settings );
	container.select( 'scene' );

	const sidebarPropertiesResizeObserver = new ResizeObserver( function () {
	logger.debug('>>> Entering ResizeObserver()');

		sidebarProperties.tabsDiv.setWidth( getComputedStyle( container.dom ).width );

	} );

	sidebarPropertiesResizeObserver.observe( container.tabsDiv.dom );

	logger.debug('<<< Exiting ResizeObserver()');
logger.debug(`<<< Exiting Sidebar(editor=${editor})`);
	return container;

}

export { Sidebar };
